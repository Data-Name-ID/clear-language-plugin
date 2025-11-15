import type { Plugin } from 'vite';
import { copyFileSync, existsSync, mkdirSync } from 'fs';
import { resolve } from 'path';

export default function manifestPlugin(): Plugin {
  return {
    name: 'manifest-plugin',
    writeBundle() {
      const distDir = resolve(__dirname, '../dist');
      
      // Убедимся, что директория dist существует
      if (!existsSync(distDir)) {
        mkdirSync(distDir, { recursive: true });
      }

      // Копируем manifest.json
      copyFileSync(
        resolve(__dirname, '../public/manifest.json'),
        resolve(distDir, 'manifest.json')
      );

      // Копируем иконки
      const icons = ['icon.png', 'icon.svg'];
      icons.forEach(icon => {
        const iconPath = resolve(__dirname, `../public/${icon}`);
        if (existsSync(iconPath)) {
          copyFileSync(iconPath, resolve(distDir, icon));
        }
      });

      console.log('✓ Manifest and icons copied to dist');
    },
  };
}
