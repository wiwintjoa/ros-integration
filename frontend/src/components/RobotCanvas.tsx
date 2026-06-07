import { useEffect, useRef } from "react";

interface Props {
  x: number;
  y: number;
}

export default function RobotCanvas({
  x,
  y,
}: Props) {
  const canvasRef =
    useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas =
      canvasRef.current;

    if (!canvas) return;

    const ctx =
      canvas.getContext("2d");

    if (!ctx) return;

    ctx.clearRect(
      0,
      0,
      canvas.width,
      canvas.height
    );

    ctx.beginPath();

    ctx.arc(
      x,
      y,
      10,
      0,
      Math.PI * 2
    );

    ctx.fill();
  }, [x, y]);

  return (
    <canvas
      ref={canvasRef}
      width={500}
      height={500}
    />
  );
}