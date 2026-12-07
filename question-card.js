const WIDTH = 1080;
const PADDING = 76;

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
}

function wrapText(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export function createQuestionCard({ topic, prompt, options, emojis = ['👍', '❤️', '🔥', '👏'] }) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = WIDTH;
  ctx.font = '700 54px system-ui, sans-serif';
  const questionLines = wrapText(ctx, prompt, WIDTH - PADDING * 2);
  const questionLineHeight = 68;
  const questionHeight = Math.max(questionLineHeight, questionLines.length * questionLineHeight);

  const optionLines = options.map((option, index) => {
    ctx.font = '500 42px system-ui, sans-serif';
    return { emoji: emojis[index], lines: wrapText(ctx, option, WIDTH - PADDING * 2 - 150) };
  });
  const rowHeights = optionLines.map(({ lines }) => Math.max(80, lines.length * 54 + 22));
  const optionsHeight = rowHeights.reduce((total, height) => total + height, 0) + 32;
  const height = 230 + questionHeight + 70 + optionsHeight + 220;
  canvas.height = height;

  const bg = ctx.createLinearGradient(0, 0, WIDTH, height);
  bg.addColorStop(0, '#16c878');
  bg.addColorStop(.55, '#22c5aa');
  bg.addColorStop(1, '#079fbe');
  ctx.fillStyle = bg;
  roundedRect(ctx, 0, 0, WIDTH, height, 62);
  ctx.fill();

  ctx.fillStyle = 'rgba(255,255,255,.20)';
  roundedRect(ctx, PADDING, 62, WIDTH - PADDING * 2, 74, 36);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '700 34px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(`🧠  ${String(topic || 'RETO DE FILOSOFÍA').toUpperCase()}`, PADDING + 24, 99, WIDTH - PADDING * 2 - 48);

  let y = 205;
  ctx.fillStyle = '#fff';
  ctx.font = '700 54px system-ui, sans-serif';
  ctx.textBaseline = 'top';
  questionLines.forEach(line => {
    ctx.fillText(line, PADDING, y, WIDTH - PADDING * 2);
    y += questionLineHeight;
  });
  y += 42;

  const optionsX = PADDING;
  ctx.fillStyle = 'rgba(255,255,255,.18)';
  roundedRect(ctx, optionsX, y, WIDTH - PADDING * 2, optionsHeight, 34);
  ctx.fill();
  y += 22;
  optionLines.forEach(({ emoji, lines }, index) => {
    const rowHeight = rowHeights[index];
    ctx.font = '48px system-ui, sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText(emoji, PADDING + 30, y + 10);
    ctx.font = '500 42px system-ui, sans-serif';
    lines.forEach((line, lineIndex) => ctx.fillText(line, PADDING + 104, y + 10 + lineIndex * 54, WIDTH - PADDING * 2 - 150));
    y += rowHeight;
  });
  y += 48;
  ctx.fillStyle = '#fff';
  ctx.font = '600 34px system-ui, sans-serif';
  ctx.fillText('Reacciona con el emoji de tu respuesta 👇', PADDING, y, WIDTH - PADDING * 2);
  ctx.font = '700 30px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Preguntados · Filosofía', WIDTH - PADDING, height - 62);
  return canvas;
}

export function canvasToPng(canvas) {
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('No se pudo generar la imagen')), 'image/png'));
}
