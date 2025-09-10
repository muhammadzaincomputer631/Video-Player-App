class VideoPlayer {
    constructor() {
        this.video = document.getElementById('videoPlayer');
        this.videoWrapper = document.querySelector('.video-wrapper');
        this.playPauseBtn = document.querySelector('.play-pause');
        this.playBtnLarge = document.querySelector('.play-btn-large');
        this.progressBar = document.querySelector('.progress-bar');
        this.progressFilled = document.querySelector('.progress-filled');
        this.progressHandle = document.querySelector('.progress-handle');
        this.currentTimeSpan = document.querySelector('.current-time');
        this.durationSpan = document.querySelector('.duration');
        this.volumeBtn = document.querySelector('.volume-btn');
        this.volumeSlider = document.querySelector('.volume-slider');
        this.speedBtn = document.querySelector('.speed-btn');
        this.speedText = document.querySelector('.speed-text');
        this.speedOptions = document.querySelectorAll('.speed-option');
        this.fullscreenBtn = document.querySelector('.fullscreen-btn');
        this.fileInput = document.getElementById('videoFile');
        this.playlist = document.getElementById('playlist');
        this.timeTooltip = document.querySelector('.time-tooltip');
        this.loadingSpinner = document.querySelector('.loading-spinner');
        this.videoOverlay = document.querySelector('.video-overlay');

        this.isDragging = false;
        this.currentPlaylistIndex = 0;
        this.playlistItems = [];

        this.init();
    }

    init() {
        this.bindEvents();
        this.loadPlaylist();
    }

    bindEvents() {
        // Play/Pause events
        this.playPauseBtn.addEventListener('click', () => this.togglePlay());
        this.playBtnLarge.addEventListener('click', () => this.togglePlay());
        this.video.addEventListener('click', () => this.togglePlay());

        // Video events
        this.video.addEventListener('loadstart', () => this.showLoading());
        this.video.addEventListener('canplay', () => this.hideLoading());
        this.video.addEventListener('loadedmetadata', () => this.updateDuration());
        this.video.addEventListener('timeupdate', () => this.updateProgress());
        this.video.addEventListener('ended', () => this.playNext());

        // Progress bar events
        this.progressBar.addEventListener('click', (e) => this.seek(e));
        this.progressBar.addEventListener('mousemove', (e) => this.showTimeTooltip(e));
        this.progressBar.addEventListener('mouseleave', () => this.hideTimeTooltip());

        // Progress handle drag events
        this.progressHandle.addEventListener('mousedown', () => this.isDragging = true);
        document.addEventListener('mousemove', (e) => this.drag(e));
        document.addEventListener('mouseup', () => this.isDragging = false);

        // Volume events
        this.volumeBtn.addEventListener('click', () => this.toggleMute());
        this.volumeSlider.addEventListener('input', (e) => this.changeVolume(e));

        // Speed events
        this.speedOptions.forEach(option => {
            option.addEventListener('click', (e) => this.changeSpeed(e));
        });

        // Fullscreen events
        this.fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());

        // File input events
        this.fileInput.addEventListener('change', (e) => this.loadFile(e));

        // Keyboard events
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));

        // Playlist events
        this.playlist.addEventListener('click', (e) => this.handlePlaylistClick(e));
    }

    togglePlay() {
        if (this.video.paused) {
            this.video.play();
            this.playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
            this.playBtnLarge.innerHTML = '<i class="fas fa-pause"></i>';
        } else {
            this.video.pause();
            this.playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
            this.playBtnLarge.innerHTML = '<i class="fas fa-play"></i>';
        }
    }

    updateProgress() {
        const progress = (this.video.currentTime / this.video.duration) * 100;
        this.progressFilled.style.width = `${progress}%`;
        this.progressHandle.style.left = `${progress}%`;
        this.currentTimeSpan.textContent = this.formatTime(this.video.currentTime);
    }

    updateDuration() {
        this.durationSpan.textContent = this.formatTime(this.video.duration);
    }

    seek(e) {
        const rect = this.progressBar.getBoundingClientRect();
        const pos = (e.clientX - rect.left) / rect.width;
        this.video.currentTime = pos * this.video.duration;
    }

    drag(e) {
        if (!this.isDragging) return;
        
        const rect = this.progressBar.getBoundingClientRect();
        const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        this.video.currentTime = pos * this.video.duration;
    }

    showTimeTooltip(e) {
        const rect = this.progressBar.getBoundingClientRect();
        const pos = (e.clientX - rect.left) / rect.width;
        const time = pos * this.video.duration;
        
        this.timeTooltip.textContent = this.formatTime(time);
        this.timeTooltip.style.left = `${pos * 100}%`;
        this.timeTooltip.style.opacity = '1';
    }

    hideTimeTooltip() {
        this.timeTooltip.style.opacity = '0';
    }

    toggleMute() {
        if (this.video.muted) {
            this.video.muted = false;
            this.volumeBtn.innerHTML = '<i class="fas fa-volume-up"></i>';
            this.volumeSlider.value = this.video.volume * 100;
        } else {
            this.video.muted = true;
            this.volumeBtn.innerHTML = '<i class="fas fa-volume-mute"></i>';
        }
    }

    changeVolume(e) {
        this.video.volume = e.target.value / 100;
        this.video.muted = false;
        
        if (this.video.volume === 0) {
            this.volumeBtn.innerHTML = '<i class="fas fa-volume-mute"></i>';
        } else if (this.video.volume < 0.5) {
            this.volumeBtn.innerHTML = '<i class="fas fa-volume-down"></i>';
        } else {
            this.volumeBtn.innerHTML = '<i class="fas fa-volume-up"></i>';
        }
    }

    changeSpeed(e) {
        const speed = parseFloat(e.target.dataset.speed);
        this.video.playbackRate = speed;
        this.speedText.textContent = `${speed}x`;
        
        this.speedOptions.forEach(option => option.classList.remove('active'));
        e.target.classList.add('active');
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) {
            this.videoWrapper.requestFullscreen().catch(err => {
                console.log(`Error attempting to enable fullscreen: ${err.message}`);
            });
            this.fullscreenBtn.innerHTML = '<i class="fas fa-compress"></i>';
        } else {
            document.exitFullscreen();
            this.fullscreenBtn.innerHTML = '<i class="fas fa-expand"></i>';
        }
    }

    loadFile(e) {
        const file = e.target.files[0];
        if (file) {
            const url = URL.createObjectURL(file);
            this.addToPlaylist(file.name, url);
            this.loadVideo(url);
        }
    }

    loadVideo(src) {
        this.video.src = src;
        this.video.load();
    }

    addToPlaylist(title, src) {
        const playlistItem = document.createElement('div');
        playlistItem.className = 'playlist-item';
        playlistItem.dataset.src = src;
        
        playlistItem.innerHTML = `
            <div class="playlist-thumbnail">
                <i class="fas fa-video"></i>
            </div>
            <div class="playlist-info">
                <div class="playlist-title">${title}</div>
                <div class="playlist-duration">Video File</div>
            </div>
        `;
        
        this.playlist.appendChild(playlistItem);
        this.playlistItems = document.querySelectorAll('.playlist-item');
    }

    loadPlaylist() {
        this.playlistItems = document.querySelectorAll('.playlist-item');
    }

    handlePlaylistClick(e) {
        const item = e.target.closest('.playlist-item');
        if (item) {
            this.playlistItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            
            const src = item.dataset.src;
            this.loadVideo(src);
            this.currentPlaylistIndex = Array.from(this.playlistItems).indexOf(item);
        }
    }

    playNext() {
        if (this.currentPlaylistIndex < this.playlistItems.length - 1) {
            this.currentPlaylistIndex++;
            const nextItem = this.playlistItems[this.currentPlaylistIndex];
            nextItem.click();
        }
    }

    playPrevious() {
        if (this.currentPlaylistIndex > 0) {
            this.currentPlaylistIndex--;
            const prevItem = this.playlistItems[this.currentPlaylistIndex];
            prevItem.click();
        }
    }

    handleKeyboard(e) {
        if (e.target.tagName === 'INPUT') return;
        
        switch(e.code) {
            case 'Space':
                e.preventDefault();
                this.togglePlay();
                break;
            case 'ArrowLeft':
                this.video.currentTime -= 10;
                break;
            case 'ArrowRight':
                this.video.currentTime += 10;
                break;
            case 'ArrowUp':
                e.preventDefault();
                this.video.volume = Math.min(1, this.video.volume + 0.1);
                this.volumeSlider.value = this.video.volume * 100;
                break;
            case 'ArrowDown':
                e.preventDefault();
                this.video.volume = Math.max(0, this.video.volume - 0.1);
                this.volumeSlider.value = this.video.volume * 100;
                break;
            case 'KeyF':
                this.toggleFullscreen();
                break;
            case 'KeyM':
                this.toggleMute();
                break;
        }
    }

    showLoading() {
        this.loadingSpinner.style.display = 'block';
    }

    hideLoading() {
        this.loadingSpinner.style.display = 'none';
    }

    formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
}

// Initialize the video player when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new VideoPlayer();
});
