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

    const width = canvas.width;
    const height = canvas.height;
    const padding = 40;
    const worldMin = -20;
    const worldMax = 20;
    const worldSize = worldMax - worldMin;

    const toCanvasX = (value: number) =>
      padding +
      ((value - worldMin) / worldSize) *
        (width - padding * 2);

    const toCanvasY = (value: number) =>
      height -
      padding -
      ((value - worldMin) / worldSize) *
        (height - padding * 2);

    const robotX = toCanvasX(y);
    const robotY = toCanvasY(x);

    ctx.clearRect(0, 0, width, height);

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = "#e5e7eb";
    ctx.lineWidth = 1;

    for (let value = worldMin; value <= worldMax; value += 2) {
      const gridX = toCanvasX(value);
      const gridY = toCanvasY(value);

      ctx.beginPath();
      ctx.moveTo(gridX, padding);
      ctx.lineTo(gridX, height - padding);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(padding, gridY);
      ctx.lineTo(width - padding, gridY);
      ctx.stroke();
    }

    ctx.strokeStyle = "#9ca3af";
    ctx.lineWidth = 2;
    ctx.strokeRect(
      padding,
      padding,
      width - padding * 2,
      height - padding * 2
    );

    ctx.strokeStyle = "#6b7280";
    ctx.beginPath();
    ctx.moveTo(toCanvasX(0), padding);
    ctx.lineTo(toCanvasX(0), height - padding);
    ctx.moveTo(padding, toCanvasY(0));
    ctx.lineTo(width - padding, toCanvasY(0));
    ctx.stroke();

    ctx.fillStyle = "#7c3aed";
    ctx.beginPath();
    ctx.arc(robotX, robotY, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#111827";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#111827";
    ctx.font = "16px ui-monospace, Consolas, monospace";
    ctx.fillText(
      `x: ${x.toFixed(0)}, y: ${y.toFixed(0)}`,
      padding,
      24
    );

    ctx.fillStyle = "#4b5563";
    ctx.font = "13px ui-monospace, Consolas, monospace";
    ctx.fillText("W / forward", width / 2 - 42, padding - 12);
    ctx.fillText("S / backward", width / 2 - 46, height - 14);
    ctx.fillText("A / left", padding + 4, height / 2 - 8);
    ctx.fillText("D / right", width - padding - 70, height / 2 - 8);
  }, [x, y]);

  return (
    <canvas
      ref={canvasRef}
      width={500}
      height={500}
    />
  );
}
