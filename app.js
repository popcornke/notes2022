
'use strict';

/* =====================================
   INITIALIZATION
===================================== */

const $ = id => document.getElementById(id);

const wall = $('notes');
const reader = $('reader');

const welcomeModal = $('welcomeModal');
const enterButton = $('enterButton');

const music = $('music');
const sound = $('sound');

const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
);

let activeCard = null;
let closeTimer = null;

let hasEntered = false;
let welcomeClosing = false;

let intentionallyPaused = false;
let starting = false;
let fadeFrame = null;

const targetVolume = .28;

music.volume = .02;

/* =====================================
   REMOVE OLD READ STATUS
===================================== */

try {

    localStorage.removeItem('mikeee-read-notes');

} catch (_) {

    // Continue if localStorage is unavailable.

}

/* =====================================
   UTILITY FUNCTIONS
===================================== */

function make(tag, className, content) {

    const element = document.createElement(tag);

    if (className) {

        element.className = className;

    }

    if (content !== undefined) {

        element.textContent = content;

    }

    return element;

}

function randomBetween(min, max) {

    return Math.random() * (max - min) + min;

}

/* =====================================
   WELCOME MODAL
===================================== */

function showWelcome() {

    welcomeModal.showModal();

    document.body.classList.add('reading');

}

function enterWebsite() {

    if (welcomeClosing) return;

    welcomeClosing = true;

    hasEntered = true;

    welcomeModal.classList.add('leaving');

    playMusic();

    setTimeout(() => {

        welcomeModal.close();

        welcomeModal.classList.remove('leaving');

        document.body.classList.remove('reading');

        welcomeClosing = false;

    }, reducedMotion.matches ? 0 : 400);

}

enterButton.addEventListener(
    'click',
    enterWebsite
);

welcomeModal.addEventListener('cancel', event => {

    event.preventDefault();

    enterWebsite();

});

/* =====================================
   RENDER FLOATING STICKY NOTES
===================================== */

function renderNotes() {

    const fragment = document.createDocumentFragment();

    notes.forEach((note, index) => {

        const number = String(index + 1).padStart(2, '0');

        const wrapper = make('div', 'note-wrap');

        wrapper.style.setProperty(
            '--enter',
            Math.min(index, 15) * 45 + 'ms'
        );

        const card = make('button', 'note');

        card.type = 'button';

        card.dataset.tone = String(index % 6);

        card.setAttribute(
            'aria-label',
            'Open note ' + number
        );

        card.setAttribute(
            'aria-haspopup',
            'dialog'
        );

        card.style.setProperty(
            '--tilt',
            randomBetween(-3, 3).toFixed(2) + 'deg'
        );

        card.style.setProperty(
            '--offset',
            randomBetween(0, 9).toFixed(2) + 'px'
        );

        card.style.setProperty(
            '--duration',
            randomBetween(6, 10).toFixed(2) + 's'
        );

        card.style.setProperty(
            '--delay',
            (-randomBetween(0, 8)).toFixed(2) + 's'
        );

        const caption = make(
            'span',
            'note-number',
            'note ' + number
        );

        const heart = make(
            'span',
            'note-heart',
            '♡'
        );

        heart.setAttribute(
            'aria-hidden',
            'true'
        );

        const hint = make(
            'span',
            'note-hint',
            'open me'
        );

        const fold = make(
            'span',
            'note-fold'
        );

        fold.setAttribute(
            'aria-hidden',
            'true'
        );

        card.append(
            caption,
            heart,
            hint,
            fold
        );

        card.addEventListener('click', () => {

            openNote(
                note,
                number,
                card
            );

        });

        wrapper.append(card);

        fragment.append(wrapper);

    });

    wall.replaceChildren(fragment);

}

/* =====================================
   OPEN PERSONAL LETTER
===================================== */

function openNote(note, number, card) {

    if (
        reader.open ||
        welcomeModal.open
    ) return;

    activeCard = card;

    $('letterId').textContent = 'note ' + number;

    $('letterTitle').textContent =
        note.title || 'Note ' + number;

    $('letterBody').textContent = note.message;

    $('letter').dataset.tone =
        card.dataset.tone;

    card.classList.add('is-opening');

    reader.showModal();

    document.body.classList.add('reading');

    reader.scrollTop = 0;

    playMusic();

}

/* =====================================
   CLOSE PERSONAL LETTER
===================================== */

function closeNote() {

    if (
        !reader.open ||
        closeTimer !== null
    ) return;

    reader.classList.add('closing');

    closeTimer = setTimeout(() => {

        reader.close();

        reader.classList.remove('closing');

        document.body.classList.remove('reading');

        if (activeCard) {

            activeCard.classList.remove(
                'is-opening'
            );

            activeCard.focus({
                preventScroll: true
            });

        }

        activeCard = null;

        closeTimer = null;

    }, reducedMotion.matches ? 0 : 300);

}

$('closeReader').addEventListener(
    'click',
    closeNote
);

/* Close with ESC */

reader.addEventListener('cancel', event => {

    event.preventDefault();

    closeNote();

});

/* Close by tapping outside the letter */

reader.addEventListener('click', event => {

    if (event.target === reader) {

        closeNote();

    }

});

/* =====================================
   SHINING STARS
===================================== */

function createStars() {

    const container = $('stars');

    container.replaceChildren();

    const starCount = 15;

    for (let index = 0; index < starCount; index++) {

        const star = make('span', 'star');

        if (index < 3) {

            star.classList.add('bright');

        }

        star.style.left =
            randomBetween(4, 96) + '%';

        star.style.top =
            randomBetween(4, 96) + '%';

        star.style.setProperty(
            '--size',
            randomBetween(1, 2.5) + 'px'
        );

        star.style.setProperty(
            '--duration',
            randomBetween(7, 15) + 's'
        );

        star.style.setProperty(
            '--delay',
            (-randomBetween(0, 20)) + 's'
        );

        container.append(star);

    }

}

/* =====================================
   OCCASIONAL SHOOTING STAR
===================================== */

function scheduleShootingStar() {

    if (reducedMotion.matches) return;

    const delay = randomBetween(
        40000,
        60000
    );

    setTimeout(() => {

        const star = $('shootingStar');

        if (
            !document.hidden &&
            !reducedMotion.matches &&
            hasEntered
        ) {

            star.style.top =
                randomBetween(5, 30) + '%';

            star.style.left =
                randomBetween(4, 25) + '%';

            star.classList.add('active');

            setTimeout(() => {

                star.classList.remove('active');

            }, 2000);

        }

        scheduleShootingStar();

    }, delay);

}

/* =====================================
   SMOOTH MUSIC FADE-IN
===================================== */

function fadeInMusic() {

    if (fadeFrame !== null) {

        cancelAnimationFrame(fadeFrame);

    }

    const start = performance.now();

    const duration = 2500;

    const initialVolume = .02;

    music.volume = initialVolume;

    function animate(now) {

        if (music.paused) {

            fadeFrame = null;

            return;

        }

        const progress = Math.min(
            (now - start) / duration,
            1
        );

        music.volume = initialVolume +
            (targetVolume - initialVolume) * progress;

        if (progress < 1) {

            fadeFrame = requestAnimationFrame(animate);

        } else {

            fadeFrame = null;

        }

    }

    fadeFrame = requestAnimationFrame(animate);

}

/* =====================================
   MUSIC PLAYER
===================================== */

function refreshSound() {

    const playing = !music.paused;

    sound.classList.toggle(
        'playing',
        playing
    );

    sound.setAttribute(
        'aria-pressed',
        String(playing)
    );

    sound.setAttribute(
        'aria-label',
        playing
            ? 'Pause background music'
            : 'Play background music'
    );

    $('soundLabel').textContent =
        music.error
            ? 'Audio unavailable'
            : playing
                ? 'Sound on'
                : 'Sound off';

}

async function playMusic() {

    if (
        !hasEntered ||
        starting ||
        !music.paused ||
        intentionallyPaused
    ) return;

    starting = true;

    try {

        await music.play();

    } catch (_) {

        // Mobile browsers may require a user interaction.

    } finally {

        starting = false;

        refreshSound();

    }

}

/* Play or pause */

sound.addEventListener('click', event => {

    event.stopPropagation();

    if (music.paused) {

        intentionallyPaused = false;

        playMusic();

    } else {

        intentionallyPaused = true;

        music.pause();

    }

    refreshSound();

});

music.addEventListener('play', () => {

    fadeInMusic();

    refreshSound();

});

music.addEventListener('pause', () => {

    if (fadeFrame !== null) {

        cancelAnimationFrame(fadeFrame);

        fadeFrame = null;

    }

    refreshSound();

});

music.addEventListener(
    'error',
    refreshSound
);

/* Mobile audio retry */

document.addEventListener('click', event => {

    if (
        hasEntered &&
        !event.target.closest('#sound')
    ) {

        playMusic();

    }

});

document.addEventListener('touchend', event => {

    if (
        hasEntered &&
        !event.target.closest('#sound')
    ) {

        playMusic();

    }

}, {

    passive: true

});

/* =====================================
   START WEBSITE
===================================== */

createStars();

renderNotes();

scheduleShootingStar();

showWelcome();
