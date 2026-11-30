// Made-up people, a show and songs that several test files share.

export const maya = { id: 'u-maya', email: 'maya@test.dev', password: 'secret123' };
export const jon = { id: 'u-jon', email: 'jon@test.dev', password: 'secret123' };
export const viewer = { id: 'u-viewer', email: 'viewer@test.dev', password: 'secret123' };

export const show = { id: 1, slug: 'anotr-pacha-nyc', artist: 'ANOTR', venue: 'Pacha NYC', date_local: '2026-10-10', cover: null };
export const emptyShow = { id: 2, slug: 'luke-dean-storehouse', artist: 'Luke Dean & Max Dean', venue: 'Brooklyn Storehouse', date_local: '2026-09-19', cover: null };

export const pumpUpTheJam = { id: 10, show_id: 1, title: 'Pump up the jam', normalized_title: 'pump up the jam', position: 1, created_by: null };
export const relaxMyEyes = { id: 11, show_id: 1, title: 'Relax My Eyes', normalized_title: 'relax my eyes', position: 2, created_by: null };
export const cheatCode = { id: 12, show_id: 1, title: 'Cheat Code', normalized_title: 'cheat code', position: 3, created_by: null };

export function clip(id, user, song, recordedAt) {
  return {
    id, show_id: song.show_id, song_id: song.id, filename: `${id}.mp4`,
    storage_path: `${user.id}/${id}.mp4`, thumb_path: `${user.id}/${id}.jpg`,
    duration_s: 2, recorded_at: recordedAt, uploaded_by: user.id, created_at: recordedAt,
  };
}

export const songPage = (song) => `song.html?show=anotr-pacha-nyc&song=${encodeURIComponent(song.normalized_title)}`;
