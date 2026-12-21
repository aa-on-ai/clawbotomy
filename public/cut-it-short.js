(() => {
  const scene = document.querySelector('.scene');
  const scissors = document.querySelector('.scissors');
  const replay = document.querySelector('.replay');
  const punchline = document.querySelector('.punchline');

  if (!scene || !scissors || !replay || !punchline) return;

  const cut = () => {
    if (scene.dataset.state === 'cut') return;
    scene.dataset.state = 'cut';
    scissors.setAttribute('aria-label', 'Celebration cut short');
    replay.hidden = false;
  };

  const reset = () => {
    scene.dataset.state = 'celebrating';
    scissors.setAttribute('aria-label', 'Cut the celebration short');
    replay.hidden = true;
    void scene.offsetWidth;
    scissors.focus({ preventScroll: true });
  };

  scissors.addEventListener('click', cut);
  replay.addEventListener('click', reset);
})();
