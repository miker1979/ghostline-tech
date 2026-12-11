# Ghostline Interactive 2.0 — GI-001
Obsidian Crimson theme and gaming homepage preview. This branch is isolated from production.
## Preview locally
From the repository root run `py -m http.server 8000` (or `python3 -m http.server 8000`).
Open http://localhost:8000/interactive/ . HTTP is required for the JSON catalog; file:// shows fallback links.
## Design
- Obsidian #09090B, gunmetal #202024, crimson #B91C35, antique gold #D4AF37, bone white #F1EEE7.
- Semantic CSS tokens, separate from corporate styles; high-contrast lighter crimson for text.
- Responsive game cards, filter buttons, reduced-motion support, focus states and optional studio video.
- Game catalog: edit data/games.json to add a game or update its status. Existing public detail and download URLs remain unchanged.
- Do not expose internal project codenames or imply that planned browser games are playable.
## Next milestones
1. Finish corporate Tailwind integration; then map gaming tokens to the agreed Tailwind build.
2. Review preview on desktop/mobile, keyboard, catalog fallback, video and external links.
3. Add reusable game detail templates and separate Play Online, Creator Showcase, News and Crypt pages.
4. Establish creator submission permissions, moderation and privacy rules before accepting public uploads.
5. Preserve old URLs and update navigation/sitemap only after review and production approval.
No new game server, creator upload system, storefront or account system is implemented in GI-001.

## GI-002 — Expanded portal preview
- Separate Play Online, Creator Showcase and Studio News pages are now linked by the gaming navigation.
- The 9th Vessel uses an optional provisional previewCover at ../images/the-9th-vessel-red-cover.jpg. Add the approved JPG before deployment; the game catalog displays a text fallback if the asset is unavailable. Do not overwrite the retired artwork.
- All other game links and the existing corporate site remain intact.
- Browser multiplayer and creator upload/approval infrastructure remain planned. Creator interest uses the existing contact page.
