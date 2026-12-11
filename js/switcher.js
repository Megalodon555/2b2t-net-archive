(() => {
  const buttons = Array.from(document.querySelectorAll('.era-btn[data-src]'));
  const autoplayBtn = document.getElementById('autoplayBtn');
  const frames = [document.getElementById('frameA'), document.getElementById('frameB')];

  let activeFrameIdx = 0;
  let currentIdx = 0;
  let isTransitioning = false;
  let autoplayTimer = null;

  function triggerInnerAnimation(frame, type) {
    try {
      const doc = frame.contentDocument || frame.contentWindow.document;
      if (!doc || !doc.body) return;
      doc.body.classList.remove('era-enter', 'era-exit');
      void doc.body.offsetWidth;
      doc.body.classList.add(type);
    } catch (_) {
    }
  }

  function switchToIndex(targetIdx) {
    if (targetIdx === currentIdx || isTransitioning) return;
    isTransitioning = true;

    const nextSrc = buttons[targetIdx].dataset.src;
    const outgoingFrame = frames[activeFrameIdx];
    const incomingIdx = 1 - activeFrameIdx;
    const incomingFrame = frames[incomingIdx];

    buttons.forEach((btn, i) => btn.classList.toggle('active', i === targetIdx));
    currentIdx = targetIdx;

    triggerInnerAnimation(outgoingFrame, 'era-exit');

    const onFrameReady = () => {
      incomingFrame.removeEventListener('load', onFrameReady);

      triggerInnerAnimation(incomingFrame, 'era-enter');
      outgoingFrame.classList.remove('is-visible');
      outgoingFrame.classList.add('is-leaving');
      incomingFrame.classList.remove('is-leaving');
      incomingFrame.classList.add('is-visible');

      setTimeout(() => {
        outgoingFrame.classList.remove('is-leaving');
        activeFrameIdx = incomingIdx;
        isTransitioning = false;
      }, 620);
    };

    incomingFrame.addEventListener('load', onFrameReady);
    incomingFrame.src = nextSrc;
  }

  buttons.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      stopAutoplay();
      switchToIndex(idx);
    });
  });

  function stopAutoplay() {
    if (autoplayTimer) {
      clearInterval(autoplayTimer);
      autoplayTimer = null;
    }
    autoplayBtn.textContent = '▶';
    autoplayBtn.classList.remove('playing');
  }

  autoplayBtn.addEventListener('click', () => {
    if (autoplayTimer) {
      stopAutoplay();
    } else {
      autoplayBtn.textContent = '❚❚';
      autoplayBtn.classList.add('playing');
      autoplayTimer = setInterval(() => {
        const next = (currentIdx + 1) % buttons.length;
        switchToIndex(next);
      }, 4500);
    }
  });
})();
