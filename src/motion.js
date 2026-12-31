// Tiny Web Animations API helper. Keeps the page dependency-free while providing
// the cinematic fade / blur / depth transitions used by the story.
const toElements = (target) => {
  if (typeof target === 'string') return [...document.querySelectorAll(target)];
  if (target instanceof Element) return [target];
  if (target && typeof target.length === 'number') return [...target].filter((item) => item instanceof Element);
  return [];
};

const activeAnimations = new WeakMap();

function easingFor(ease = 'power3.out') {
  const map = {
    'none': 'linear',
    'power1.out': 'cubic-bezier(.25,.8,.25,1)',
    'power2.out': 'cubic-bezier(.2,.75,.25,1)',
    'power3.out': 'cubic-bezier(.16,1,.3,1)',
    'power4.out': 'cubic-bezier(.12,1,.25,1)',
    'expo.out': 'cubic-bezier(.16,1,.3,1)',
    'power2.in': 'cubic-bezier(.55,0,.8,.45)',
    'power1.inOut': 'cubic-bezier(.5,0,.5,1)',
    'power2.inOut': 'cubic-bezier(.45,0,.55,1)',
    'back.out(1.7)': 'cubic-bezier(.2,1.45,.4,1)',
    'elastic.out(1, 0.35)': 'cubic-bezier(.16,1.5,.3,1)',
  };
  return map[ease] || 'cubic-bezier(.2,.75,.25,1)';
}

function transformFrom(props = {}) {
  const parts = [];
  const x = props.x ?? 0;
  const y = props.y ?? 0;
  const scale = props.scale ?? 1;
  if (x || y) parts.push(`translate3d(${typeof x === 'number' ? `${x}px` : x}, ${typeof y === 'number' ? `${y}px` : y}, 0)`);
  if (props.rotate) parts.push(`rotate(${typeof props.rotate === 'number' ? `${props.rotate}deg` : props.rotate})`);
  if (props.rotateX !== undefined) parts.push(`rotateX(${typeof props.rotateX === 'number' ? `${props.rotateX}deg` : props.rotateX})`);
  if (props.rotateY !== undefined) parts.push(`rotateY(${typeof props.rotateY === 'number' ? `${props.rotateY}deg` : props.rotateY})`);
  if (scale !== 1) parts.push(`scale(${scale})`);
  return parts.length ? parts.join(' ') : 'none';
}

function frameFor(element, props, includeDefaults = false) {
  const frame = {};
  const hasTransform = ['x', 'y', 'scale', 'rotate', 'rotateX', 'rotateY'].some((key) => key in props);
  if (hasTransform) frame.transform = transformFrom(props);
  if ('autoAlpha' in props) {
    frame.opacity = props.autoAlpha;
    frame.visibility = Number(props.autoAlpha) <= 0 ? 'hidden' : 'visible';
  }
  for (const key of ['opacity', 'filter', 'width', 'clipPath', 'borderColor', 'backgroundColor']) {
    if (key in props && props[key] !== 'auto') frame[key] = props[key];
  }
  if (includeDefaults && !('opacity' in frame)) frame.opacity = getComputedStyle(element).opacity;
  return frame;
}

function applyFinal(element, props) {
  if (props.clearProps === 'all') {
    element.removeAttribute('style');
    return;
  }
  if (['x', 'y', 'scale', 'rotate', 'rotateX', 'rotateY'].some((key) => key in props)) {
    element.style.transform = transformFrom(props);
  }
  if ('autoAlpha' in props) {
    element.style.opacity = String(props.autoAlpha);
    element.style.visibility = Number(props.autoAlpha) <= 0 ? 'hidden' : 'visible';
  }
  for (const key of ['opacity', 'filter', 'width', 'clipPath', 'borderColor', 'backgroundColor']) {
    if (key in props && props[key] !== 'auto') element.style[key] = typeof props[key] === 'number' && key !== 'opacity' ? `${props[key]}px` : String(props[key]);
  }
}

function animateElement(element, fromProps, toProps, options = {}) {
  const duration = Math.max(0, Number(toProps.duration ?? options.duration ?? 0.5));
  const delay = Math.max(0, Number(toProps.delay ?? options.delay ?? 0));
  const ease = easingFor(toProps.ease ?? options.ease);
  const from = fromProps ? frameFor(element, fromProps, true) : null;
  const to = frameFor(element, toProps);
  const finalProps = { ...toProps };
  delete finalProps.duration;
  delete finalProps.delay;
  delete finalProps.ease;
  delete finalProps.stagger;
  delete finalProps.overwrite;
  delete finalProps.onComplete;
  delete finalProps.height;

  const previous = activeAnimations.get(element);
  if (previous && toProps.overwrite !== false) previous.cancel();

  if (duration === 0 || !element.animate) {
    if (from) applyFinal(element, fromProps);
    applyFinal(element, finalProps);
    toProps.onComplete?.();
    return null;
  }

  const animation = element.animate(from ? [from, to] : [frameFor(element, { opacity: getComputedStyle(element).opacity }), to], {
    duration: duration * 1000,
    delay: delay * 1000,
    easing: ease,
    fill: 'forwards',
  });
  activeAnimations.set(element, animation);
  animation.onfinish = () => {
    applyFinal(element, finalProps);
    animation.cancel();
    if (activeAnimations.get(element) === animation) activeAnimations.delete(element);
    toProps.onComplete?.();
  };
  return animation;
}

function distribute(target, from, to, options = {}) {
  const elements = toElements(target);
  const stagger = Number(to.stagger ?? options.stagger ?? 0);
  elements.forEach((element, index) => {
    const end = { ...to, delay: Number(to.delay ?? options.delay ?? 0) + index * stagger };
    const start = from ? { ...from } : null;
    animateElement(element, start, end, options);
  });
}

function set(target, props = {}) {
  toElements(target).forEach((element) => applyFinal(element, props));
}

function to(target, props = {}) {
  distribute(target, null, props);
}

function fromTo(target, from, toProps = {}) {
  distribute(target, from, toProps);
}

function timeline(config = {}) {
  let cursor = 0;
  let maxEnd = 0;
  const queue = [];
  const api = {
    to(target, props, position) {
      const start = position === undefined ? cursor : Number(position);
      const delay = Number(props.delay || 0);
      const duration = Number(props.duration || 0.5);
      queue.push({ target, props, start });
      cursor = start + duration + delay;
      maxEnd = Math.max(maxEnd, cursor);
      return api;
    },
  };
  queueMicrotask(() => {
    // The caller chains synchronously; execute once the current task completes.
    queue.forEach(({ target, props, start }) => {
      const elements = toElements(target);
      elements.forEach((element, index) => {
        const copy = { ...props, delay: Number(props.delay || 0) + start + index * Number(props.stagger || 0) };
        animateElement(element, null, copy);
      });
    });
    setTimeout(() => config.onComplete?.(), maxEnd * 1000 + 35);
  });
  return api;
}

function killTweensOf(target) {
  toElements(target).forEach((element) => {
    activeAnimations.get(element)?.cancel();
    activeAnimations.delete(element);
  });
}

export const gsap = { set, to, fromTo, timeline, killTweensOf };
