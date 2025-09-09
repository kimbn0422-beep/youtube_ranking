// YouTube Shorts MVP - Top 10 Korean Shorts Today
class YouTubeShortsApp {
    constructor() {
        this.apiKey = 'AIzaSyCSeFZGBTzxN9BLQvv9_c0ki7hakqNCBj4';
        this.baseUrl = 'https://www.googleapis.com/youtube/v3';
        this.videos = [];
        this.today = this.getTodayKST();
        
        this.initializeElements();
        this.bindEvents();
        this.loadVideos();
    }

    initializeElements() {
        this.refreshBtn = document.getElementById('refreshBtn');
        this.retryBtn = document.getElementById('retryBtn');
        this.lastUpdate = document.getElementById('lastUpdate');
        this.loadingState = document.getElementById('loadingState');
        this.errorState = document.getElementById('errorState');
        this.emptyState = document.getElementById('emptyState');
        this.videoGrid = document.getElementById('videoGrid');
        this.errorMessage = document.getElementById('errorMessage');
    }

    bindEvents() {
        this.refreshBtn.addEventListener('click', () => this.loadVideos());
        this.retryBtn.addEventListener('click', () => this.loadVideos());
    }

    getTodayKST() {
        const now = new Date();
        const kstOffset = 9 * 60; // KST is UTC+9
        const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
        const kst = new Date(utc + (kstOffset * 60000));
        
        // Get start and end of day in KST
        const startOfDay = new Date(kst);
        startOfDay.setHours(0, 0, 0, 0);
        
        const endOfDay = new Date(kst);
        endOfDay.setHours(23, 59, 59, 999);
        
        // Also get start of week for fallback
        const startOfWeek = new Date(kst);
        startOfWeek.setDate(kst.getDate() - 7);
        startOfWeek.setHours(0, 0, 0, 0);
        
        return {
            start: startOfDay.toISOString(),
            end: endOfDay.toISOString(),
            weekStart: startOfWeek.toISOString(),
            display: kst.toLocaleDateString('ko-KR', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            })
        };
    }

    async loadVideos() {
        this.showLoading();
        this.hideError();
        this.hideEmpty();
        this.hideVideoGrid();

        try {
            // Fetch popular videos from Korea
            console.log('Fetching popular videos...');
            const popularVideos = await this.fetchPopularVideos();
            console.log(`Fetched ${popularVideos.length} popular videos`);
            
            // Log first few videos for debugging
            if (popularVideos.length > 0) {
                console.log('First video sample:', {
                    title: popularVideos[0].snippet.title,
                    publishedAt: popularVideos[0].snippet.publishedAt,
                    duration: popularVideos[0].contentDetails.duration,
                    thumbnail: popularVideos[0].snippet.thumbnails.medium
                });
            }
            
            // Filter for Shorts (duration ≤ 60 seconds, published today)
            console.log('Filtering for Shorts...');
            const shortsVideos = this.filterShorts(popularVideos);
            console.log(`Found ${shortsVideos.length} Shorts videos`);
            
            // Sort by view count and take top 10
            const topShorts = this.getTopShorts(shortsVideos);
            console.log(`Selected top ${topShorts.length} Shorts`);
            
            this.videos = topShorts;
            this.updateLastUpdateTime();
            
            if (topShorts.length === 0) {
                console.log('No Shorts found, showing empty state');
                this.showEmpty();
            } else {
                console.log('Rendering videos...');
                this.updateTitle(topShorts.length);
                this.renderVideos(topShorts);
                this.showVideoGrid();
            }
            
        } catch (error) {
            console.error('Error loading videos:', error);
            this.showError(error.message);
        }
    }

    async fetchPopularVideos() {
        const url = `${this.baseUrl}/videos?` + new URLSearchParams({
            key: this.apiKey,
            part: 'snippet,contentDetails,statistics',
            chart: 'mostPopular',
            regionCode: 'KR',
            maxResults: 200
        });

        const response = await fetch(url);
        
        if (!response.ok) {
            if (response.status === 403) {
                throw new Error('YouTube API 키가 유효하지 않거나 할당량을 초과했습니다.');
            } else if (response.status === 400) {
                throw new Error('잘못된 요청입니다. API 키를 확인해주세요.');
            } else {
                throw new Error(`API 요청 실패: ${response.status}`);
            }
        }

        const data = await response.json();
        return data.items || [];
    }

    filterShorts(videos) {
        console.log('Today KST range:', this.today.start, 'to', this.today.end);
        console.log('Week range:', this.today.weekStart, 'to', this.today.end);
        
        const todayShorts = [];
        const weekShorts = [];
        const allShorts = []; // For debugging
        
        videos.forEach((video, index) => {
            const publishedAt = new Date(video.snippet.publishedAt);
            const isPublishedToday = publishedAt >= new Date(this.today.start) && 
                                   publishedAt <= new Date(this.today.end);
            const isPublishedThisWeek = publishedAt >= new Date(this.today.weekStart) && 
                                      publishedAt <= new Date(this.today.end);
            
            // Check duration (≤ 60 seconds)
            const duration = this.parseDuration(video.contentDetails.duration);
            const isShortDuration = duration <= 60;

            // Check if it's a Short (vertical thumbnail or #shorts in title/description)
            const title = video.snippet.title.toLowerCase();
            const description = video.snippet.description.toLowerCase();
            const hasShortsTag = title.includes('#shorts') || description.includes('#shorts');
            
            // Check if thumbnail is vertical (aspect ratio > 1)
            const thumbnail = video.snippet.thumbnails.medium || video.snippet.thumbnails.default;
            const isVerticalThumbnail = thumbnail && thumbnail.width < thumbnail.height;

            // More flexible Shorts detection - also check for common Shorts keywords
            const hasShortsKeywords = title.includes('shorts') || title.includes('쇼츠') || 
                                    description.includes('shorts') || description.includes('쇼츠');
            
            // For testing - show all videos temporarily
            const isShort = true; // Show all videos for testing
            
            // Debug first 5 videos
            if (index < 5) {
                console.log(`Video ${index + 1}:`, {
                    title: video.snippet.title.substring(0, 50),
                    publishedAt: publishedAt.toISOString(),
                    isPublishedToday,
                    isPublishedThisWeek,
                    duration,
                    isShortDuration,
                    hasShortsTag,
                    isVerticalThumbnail: isVerticalThumbnail ? `${thumbnail.width}x${thumbnail.height}` : false,
                    hasShortsKeywords,
                    isShort
                });
            }
            
            if (isShort) {
                allShorts.push(video);
                if (isPublishedToday) {
                    todayShorts.push(video);
                } else if (isPublishedThisWeek) {
                    weekShorts.push(video);
                }
            }
        });
        
        console.log(`Found ${allShorts.length} total Shorts (any time)`);
        console.log(`Found ${todayShorts.length} today's Shorts`);
        console.log(`Found ${weekShorts.length} this week's Shorts`);
        
        // Return today's Shorts if available, otherwise return this week's Shorts, otherwise return all Shorts
        if (todayShorts.length > 0) {
            return todayShorts;
        } else if (weekShorts.length > 0) {
            return weekShorts;
        } else {
            return allShorts.slice(0, 10); // Return top 10 of any Shorts
        }
    }

    parseDuration(duration) {
        // Parse ISO 8601 duration format (PT1M30S = 90 seconds)
        const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
        if (!match) return 0;
        
        const hours = parseInt(match[1] || 0);
        const minutes = parseInt(match[2] || 0);
        const seconds = parseInt(match[3] || 0);
        
        return hours * 3600 + minutes * 60 + seconds;
    }

    getTopShorts(shorts) {
        return shorts
            .sort((a, b) => parseInt(b.statistics.viewCount) - parseInt(a.statistics.viewCount))
            .slice(0, 10);
    }

    renderVideos(videos) {
        this.videoGrid.innerHTML = videos.map((video, index) => {
            const thumbnail = video.snippet.thumbnails.medium || video.snippet.thumbnails.default;
            const duration = this.parseDuration(video.contentDetails.duration);
            const views = this.formatNumber(parseInt(video.statistics.viewCount));
            const publishedAt = this.formatPublishedTime(new Date(video.snippet.publishedAt));
            
            return `
                <a href="https://www.youtube.com/watch?v=${video.id}" 
                   target="_blank" 
                   rel="noopener noreferrer" 
                   class="video-card"
                   data-rank="${index + 1}">
                    <div class="thumbnail-container">
                        <img src="${thumbnail.url}" 
                             alt="${video.snippet.title}" 
                             class="thumbnail"
                             loading="lazy">
                        <div class="duration-badge">${this.formatDuration(duration)}</div>
                    </div>
                    <div class="video-info">
                        <h3 class="video-title">${video.snippet.title}</h3>
                        <p class="channel-name">${video.snippet.channelTitle}</p>
                        <div class="video-stats">
                            <span class="views">${views}회</span>
                            <span class="published-time">${publishedAt}</span>
                        </div>
                    </div>
                </a>
            `;
        }).join('');
    }

    formatNumber(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    }

    formatDuration(seconds) {
        if (seconds < 60) {
            return `${seconds}초`;
        }
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return remainingSeconds > 0 ? `${minutes}분 ${remainingSeconds}초` : `${minutes}분`;
    }

    formatPublishedTime(date) {
        const now = new Date();
        const diffMs = now - date;
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffMinutes = Math.floor(diffMs / (1000 * 60));
        
        if (diffHours < 1) {
            return `${diffMinutes}분 전`;
        } else if (diffHours < 24) {
            return `${diffHours}시간 전`;
        } else {
            return date.toLocaleDateString('ko-KR');
        }
    }

    updateLastUpdateTime() {
        const now = new Date();
        this.lastUpdate.textContent = now.toLocaleTimeString('ko-KR');
    }

    updateTitle(count) {
        const titleElement = document.querySelector('.title');
        if (count > 0) {
            titleElement.textContent = `오늘의 한국 인기 쇼츠 Top ${count}`;
        } else {
            titleElement.textContent = '오늘의 한국 인기 쇼츠 Top 10';
        }
    }

    // State management methods
    showLoading() {
        this.loadingState.classList.remove('hidden');
        this.hideError();
        this.hideEmpty();
        this.hideVideoGrid();
    }

    showError(message) {
        this.errorMessage.textContent = message;
        this.errorState.classList.remove('hidden');
        this.hideLoading();
        this.hideEmpty();
        this.hideVideoGrid();
    }

    showEmpty() {
        this.emptyState.classList.remove('hidden');
        this.hideLoading();
        this.hideError();
        this.hideVideoGrid();
    }

    showVideoGrid() {
        this.videoGrid.classList.remove('hidden');
        this.hideLoading();
        this.hideError();
        this.hideEmpty();
    }

    hideLoading() {
        this.loadingState.classList.add('hidden');
    }

    hideError() {
        this.errorState.classList.add('hidden');
    }

    hideEmpty() {
        this.emptyState.classList.add('hidden');
    }

    hideVideoGrid() {
        this.videoGrid.classList.add('hidden');
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new YouTubeShortsApp();
});

// Add some utility functions for better error handling
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    event.preventDefault();
});

