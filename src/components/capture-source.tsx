'use client';

import { useEffect } from 'react';
import { captureSource } from '@/lib/source';

export function CaptureSource() {
  useEffect(captureSource, []);
  return null;
}
