'use client';

import { useEffect, useRef } from 'react';

interface WordplayCanvasProps {
  anagrams: string[];
  sentences: string[];
}

export function WordplayCanvas({ anagrams, sentences }: WordplayCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const draw = () => {
      ctx.fillStyle = 'rgb(5, 5, 5)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw anagrams
      let posX = 10;
      let posY = 20;
      ctx.font = '16px monospace';
      ctx.fillStyle = 'rgb(60, 60, 60)';

      for (let j = anagrams.length - 1; j >= 0; j--) {
        ctx.fillText(anagrams[j], posX, posY);
        posY += 15;

        if (posY > canvas.height) {
          posX += 65;
          posY = 20;
        }
      }

      // Draw sentences
      let xPos = 10;
      let yPos = 45;
      ctx.font = '50px Helvetica, Arial, sans-serif';
      ctx.fillStyle = 'rgb(255, 252, 247)';

      for (const sentence of sentences) {
        ctx.fillText(sentence, xPos, yPos);
        yPos += 55;

        if (yPos >= canvas.height) {
          yPos = 45;
          xPos += 500;
        }
      }
    };

    draw();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [anagrams, sentences]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-10"
      style={{ background: 'rgb(5, 5, 5)' }}
    />
  );
}
