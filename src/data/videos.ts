/** Launch videos, copied from docs/launch-video in each project's own repo. Kept apart from
    work.json because the control center's Publish button rewrites that file. */
export interface Video { name: string; src: string; poster: string }

const video = (file: string, name = 'Launch video'): Video => ({ name, src: `/work/video/${file}.mp4`, poster: `/work/video/${file}.webp` })

const videos: Record<string, Video[]> = {
  'job-board': [
    video('job-board', 'App and extension'),
    video('job-board-match-scores', 'Match scores'),
    video('job-board-ghost-jobs', 'Ghost jobs'),
    video('job-board-autofill', 'Autofill'),
    video('job-board-interview-prep', 'Interview prep'),
  ],
  'recipe-page': [video('recipe-page')],
  'hustle-books': [video('hustle-books')],
  'expense-tracker': [video('expense-tracker')],
}
export const videosOf = (id: string) => videos[id] ?? []
