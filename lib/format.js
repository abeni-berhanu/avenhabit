export const format = (n) => Number(n).toLocaleString('en-US');

export const stepName = (s) => (s.type === 'timer' ? `Built-in timer, ${s.minutes} min` : 'Photo');
export const stepIcon = (s) => (s.type === 'timer' ? 'M12 5a8 8 0 100 16 8 8 0 000-16zm0 4v4l3 2M9 2h6' : 'M4 8h4l2-3h4l2 3h4v11H4zm8 2a3.5 3.5 0 100 7 3.5 3.5 0 000-7z');
