/* eslint-disable @typescript-eslint/no-explicit-any */
import * as dotenv from 'dotenv';
import { google } from 'googleapis';
dotenv.config({ path: '.env' });

const youtube = google.youtube({
  version: 'v3',
  auth: process.env.YOUTUBE_API_KEY,
});

const CHANNEL_ID = process.env.YOUTUBE_CHANNEL_ID;
const BATCH_SIZE = 50;

// Calculate estimated total duration (assuming each video is 15 minutes long)
function calculateEstimatedTotalDuration(videoCount: number): number {
  return videoCount * 15;
}

// Calculate course points based on difficulty and video count
function calculateCoursePoints(difficulty: string, videoCount: number): number {
  const basePoints =
    difficulty === 'beginner'
      ? 500
      : difficulty === 'intermediate'
        ? 750
        : 1000;
  return basePoints * videoCount * 10;
}

// Fetch all videos from the channel in batches
async function fetchChannelPlaylists() {
  if (!CHANNEL_ID) {
    throw new Error(
      'YOUTUBE_CHANNEL_ID is not defined in the environment variables.'
    );
  }
  console.log(`Fetching playlists from channel ID: ${CHANNEL_ID}...`);

  let allPlaylists: any[] = [];
  let pageToken: string | undefined = undefined;

  do {
    const response: any = await youtube.playlists.list({
      part: ['snippet', 'contentDetails'],
      channelId: CHANNEL_ID,
      maxResults: BATCH_SIZE,
      pageToken: pageToken,
    });
    const playlists = response.data.items || [];
    allPlaylists = [...allPlaylists, ...playlists];
    pageToken = response.data.nextPageToken || undefined;

    console.log(`Fetched ${playlists.length} playlists.`);
  } while (pageToken);

  return allPlaylists;
}

// Fetch all videos from a specific playlist
async function fetchPlaylistVideos(playlistId: string, playlistTitle: string) {
  console.log(
    `Fetching videos from playlist: ${playlistTitle} (ID: ${playlistId})`
  );
  let allVideos: any[] = [];
  let pageToken: string | undefined = undefined;

  do {
    const response: any = await youtube.playlistItems.list({
      part: ['snippet', 'contentDetails'],
      playlistId: playlistId,
      maxResults: BATCH_SIZE,
      pageToken: pageToken,
    });

    const videos = response.data.items || [];
    allVideos = [...allVideos, ...videos];
    pageToken = response.data.nextPageToken || undefined;
  } while (pageToken);

  console.log(
    `✅ Found ${allVideos.length} videos from playlist ID: ${playlistId}`
  );

  return allVideos;
}

// Seed courses into database
async function seedCoursesFromPlaylists() {
  console.log('Starting youtube content import...');

  // Fetch all playlists from the channel
  const playlists = await fetchChannelPlaylists();

  // Filter out system playlists (like "Uploads" and "Liked videos")
  const coursePlaylists = playlists.filter((playlist) => {
    const title = playlist.snippet.title || '';
    // skip system playlists like "Uploads" and "Liked videos"
    const isSystemPlaylist =
      title.includes('Uploads') ||
      title.includes('Liked videos') ||
      title.includes('Favorites');
    return !isSystemPlaylist;
  });
  console.log(`Processing ${coursePlaylists.length} course playlists.`);

  let coursesAdded = 0;
  let lessonsAdded = 0;

  // Process each playlist as a course
  for (const playlist of coursePlaylists) {
    const playlistId = playlist.id;
    const snippet = playlist.snippet;
  }
}

// Run the import script
seedCoursesFromPlaylists()
  .then(() => {
    console.log('YouTube content import completed.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Error during YouTube content import:', error);
    process.exit(1);
  });
