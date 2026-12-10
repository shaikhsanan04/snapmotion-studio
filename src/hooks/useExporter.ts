import { useCallback, useRef, useState } from 'react';
import type { BgMode, Config, Resolution } from '../types';

export interface ExporterOptions {
  duration: number;
  resolution: Resolution;
  bgMode: BgMode;
  config: Config;
  draw: (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    time: number,
    duration: number,
    bgMode: BgMode
  ) => void;
  onToast: (message: string) => void;
  onStart?: () => void;
}

const sanitize = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 40) || 'overlay';

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function useExporter(options: ExporterOptions) {
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [label, setLabel] = useState('');
  const busyRef = useRef(false);

  const exportVideo = useCallback(async (format: 'webm' | 'mp4') => {
    const o = optionsRef.current;
    if (busyRef.current) return;
    busyRef.current = true;
    setExporting(true);
    setProgress(0);
    o.onStart?.();

    try {
      if (typeof MediaRecorder === 'undefined') {
        throw new Error('MediaRecorder is not supported in this browser');
      }

      const width = o.resolution === '1080p' ? 1920 : 1280;
      const height = Math.round((width * 9) / 16);
      const fps = 60;
      const totalFrames = Math.max(1, Math.round(o.duration * fps));

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d', { alpha: true });
      if (!ctx) throw new Error('Canvas 2D unavailable');

      let bgMode = o.bgMode;
      let extension: 'webm' | 'mp4' = format;
      let mimeType = '';

      if (format === 'mp4') {
        const candidates = [
          'video/mp4;codecs=avc1.42E01E',
          'video/mp4;codecs=avc1.4d002a',
          'video/mp4;codecs=h264',
          'video/mp4'
        ];
        mimeType = candidates.find((m) => MediaRecorder.isTypeSupported(m)) ?? '';
        if (bgMode === 'transparent') bgMode = 'green';
        if (!mimeType) {
          mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
            ? 'video/webm;codecs=vp9'
            : 'video/webm';
          extension = 'webm';
          o.onToast('This browser cannot record MP4 — exporting a chroma-key WebM instead.');
        }
        setLabel(
          extension === 'mp4'
            ? `MP4 · ${bgMode === 'green' ? 'GREEN KEY' : bgMode.toUpperCase()}`
            : 'WEBM · CHROMA KEY'
        );
      } else {
        bgMode = 'transparent';
        mimeType =
          ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((m) =>
            MediaRecorder.isTypeSupported(m)
          ) ?? '';
        if (!mimeType) throw new Error('No WebM recorder available');
        setLabel('TRANSPARENT WEBM · ALPHA');
      }

      const stream = canvas.captureStream(fps);
      const recorderOptions: MediaRecorderOptions = {
        videoBitsPerSecond: 12_000_000
      };
      if (mimeType) recorderOptions.mimeType = mimeType;
      const recorder = new MediaRecorder(stream, recorderOptions);

      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) chunks.push(event.data);
      };
      const stopped = new Promise<void>((resolve) => {
        recorder.onstop = () => resolve();
      });

      // Give the compositor one paint before recording starts
      o.draw(ctx, width, height, 0, o.duration, bgMode);
      recorder.start(250);

      const frameDelay = 1000 / fps;
      for (let frame = 0; frame <= totalFrames; frame++) {
        const t = (frame / totalFrames) * o.duration;
        o.draw(ctx, width, height, t, o.duration, bgMode);
        if (frame % 2 === 0) {
          setProgress(Math.min(100, Math.round((frame / totalFrames) * 100)));
        }
        await new Promise((resolve) => setTimeout(resolve, frameDelay));
      }

      recorder.stop();
      await stopped;
      stream.getTracks().forEach((track) => track.stop());

      const blob = new Blob(chunks, { type: mimeType || `video/${extension}` });
      download(blob, `snapmotion-${sanitize(o.config.template)}-${sanitize(o.config.primaryText)}.${extension}`);
      setProgress(100);
      o.onToast(
        extension === 'mp4'
          ? 'MP4 saved. Key out the green background in your editor.'
          : 'Transparent WebM saved. Drop it straight onto your timeline.'
      );
    } catch (error) {
      console.error('Video export failed', error);
      o.onToast('Video export failed in this browser. Chrome or Edge works best.');
    } finally {
      busyRef.current = false;
      setExporting(false);
      setTimeout(() => setProgress(0), 900);
    }
  }, []);

  const exportPng = useCallback(async () => {
    const o = optionsRef.current;
    if (busyRef.current) return;
    busyRef.current = true;
    o.onStart?.();

    try {
      const width = o.resolution === '1080p' ? 1920 : 1280;
      const height = Math.round((width * 9) / 16);
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      const time = Math.min(o.duration * 0.55, o.duration);
      o.draw(ctx, width, height, time, o.duration, o.bgMode);

      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('PNG encode failed');
      download(blob, `snapmotion-${sanitize(o.config.template)}-${sanitize(o.config.primaryText)}.png`);
      o.onToast('Poster frame saved as PNG.');
    } catch (error) {
      console.error('PNG export failed', error);
      o.onToast('Could not save the PNG. Please try again.');
    } finally {
      busyRef.current = false;
    }
  }, []);

  return { exporting, progress, label, exportVideo, exportPng };
}
