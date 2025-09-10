// Time helper utilities for rate limiting

/**
 * Format seconds into human-readable time
 */
export function formatTimeRemaining(seconds: number): string {
    if (seconds <= 0) return 'Resetting...';

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
        return `${hours}h ${minutes}m`;
    } else if (minutes > 0) {
        return `${minutes}m ${secs}s`;
    } else {
        return `${secs}s`;
    }
}

/**
 * Get current hour window for rate limiting
 */
export function getCurrentHourWindow(): string {
    return new Date().toISOString().slice(0, 13);
}

/**
 * Calculate seconds until next hour
 */
export function getSecondsUntilNextHour(): number {
    const now = new Date();
    const nextHour = new Date(now);
    nextHour.setHours(now.getHours() + 1, 0, 0, 0);
    return Math.floor((nextHour.getTime() - now.getTime()) / 1000);
}

/**
 * Format date to readable string
 */
export function formatDate(date: Date): string {
    return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

/**
 * Parse ISO string to Date
 */
export function parseISOString(isoString: string): Date {
    return new Date(isoString);
}