const SVG_NS = 'http://www.w3.org/2000/svg';

function makeSvg(className) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  if (className) svg.setAttribute('class', className);
  return svg;
}

/**
 * Builds the Instagram icon as inline SVG.
 * @param {string} className Optional CSS class for the svg.
 */
export function makeInstagramIcon(className) {
  const svg = makeSvg(className);

  const frame = document.createElementNS(SVG_NS, 'rect');
  frame.setAttribute('x', '3');
  frame.setAttribute('y', '3');
  frame.setAttribute('width', '18');
  frame.setAttribute('height', '18');
  frame.setAttribute('rx', '5');

  const lens = document.createElementNS(SVG_NS, 'circle');
  lens.setAttribute('cx', '12');
  lens.setAttribute('cy', '12');
  lens.setAttribute('r', '4.2');

  const dot = document.createElementNS(SVG_NS, 'circle');
  dot.setAttribute('cx', '17.2');
  dot.setAttribute('cy', '6.8');
  dot.setAttribute('r', '1');
  dot.setAttribute('fill', 'currentColor');
  dot.setAttribute('stroke', 'none');

  svg.append(frame, lens, dot);
  return svg;
}

/**
 * Builds the YouTube icon as inline SVG.
 * @param {string} className Optional CSS class for the svg.
 */
export function makeYouTubeIcon(className) {
  const svg = makeSvg(className);

  const frame = document.createElementNS(SVG_NS, 'rect');
  frame.setAttribute('x', '2.5');
  frame.setAttribute('y', '5.5');
  frame.setAttribute('width', '19');
  frame.setAttribute('height', '13');
  frame.setAttribute('rx', '4');

  const play = document.createElementNS(SVG_NS, 'path');
  play.setAttribute('d', 'M10.2 9.3v5.4l4.6-2.7z');
  play.setAttribute('fill', 'currentColor');
  play.setAttribute('stroke', 'none');

  svg.append(frame, play);
  return svg;
}
