import type { Metadata } from 'expo-router/server';

export function generateMetadata(): Metadata {
  return { title: 'Re-Schedule', description: 'Build habits that fit your day.' };
}

export { default } from '../workbench/workbench';
