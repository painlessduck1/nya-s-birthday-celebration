// ✏️ Edit everything on the birthday page from this one file.
// Photos: drop files into /public/photos and set `src: "/photos/your-file.jpg"`.
// Video: drop a file into /public/video and set `videoSrc: "/video/nya.mp4"`, or paste any YouTube link (watch, youtu.be or embed — unlisted videos work) into `videoEmbedUrl`.
// Music: drop an mp3 into /public/music and set `musicSrc: "music/song.mp3"`.
// Opening show (lights, record, projector, cake, match, candle): lives in /public/intro. Its words and settings are in /public/intro/config.js.

export const birthday = {
  name: "Nya",
  from: "Aayu",
  heroLines: [
    "Today the world got a little brighter,",
    "because it's the day you arrived in it.",
    "Happy birthday, my love.",
  ],
  reasons: [
    { title: "Your laugh", text: "It's my favourite sound in the whole world — I'd do anything to hear it again." },
    { title: "Your kindness", text: "You make everyone around you feel seen, especially me." },
    { title: "Your eyes", text: "One look and my entire day resets to perfect." },
    { title: "Your strength", text: "You face everything with so much grace. You inspire me every day." },
  ],
  photos: [
    { src: "", caption: "Where it all began" },
    { src: "", caption: "That sunset" },
    { src: "", caption: "Our silly faces" },
    { src: "", caption: "Adventure day" },
    { src: "", caption: "Cosy evenings" },
    { src: "", caption: "Just us" },
  ],
  gameGoal: 10,
  gameReward: "You popped them all! Here's a little film, just for you 💖",
  videoSrc: "video/nya.mp4", // put your 1080p or 720p file at public/video/nya.mp4
  videoEmbedUrl: "https://youtu.be/AOznCYzwSIw",
  videoPoster: "",
  // Plays in the background the whole time; pauses during videos; the music button stops it.
  musicSrc: "music/zulfein.mp3",
  // Hides most of YouTube's title/channel bar by zooming the video slightly. 1 = no zoom (full frame, YouTube bar may show).
  videoCrop: 1.15,
  // The cinematic message begins automatically when the video ends.
  outroScenes: [
    {
      title: "Nya…",
      body: "Before this little surprise ends, there’s something my heart needs to tell you.",
    },
    {
      title: "I’m so sorry, my love.",
      body: "I couldn’t give you a physical gift today — something beautiful to hold, unwrap, and keep. And more than anything, I wish I could be there to give it to you myself.",
    },
    {
      title: "But I still wanted to give you something meaningful.",
      body: "So, in your name, I donated food, cake, and a birthday celebration to children in need — a little happiness shared with little hearts who deserved it.",
    },
    {
      title: "No fancy wrapping. No ribbons.",
      body: "Just warm food, sweet cake, bright smiles, and the joy of a birthday party. And every bit of it carried your name.",
    },
    {
      title: "Because that is what you do, Nya.",
      body: "You make the world softer, warmer, and more beautiful just by being in it. Today, your kindness reached people you may never meet — and I hope that makes you smile.",
    },
    {
      title: "Happy Birthday, my beautiful Nya.",
      body: "May every wish you whisper find its way to you. May life return every bit of love you give, and may you always know how deeply you are loved.\n\nYou are my greatest gift. Today and always.\n\nForever yours, Aayu ♡",
      final: true,
    },
  ],
  // The last card, just before the finale (it took the place of the old "Make a wish" cake).
  lastCardKicker: "The last card",
  lastCard: ["lastly...", "I'd like to wish you one more time", "a very happy birthday, Nya ❤️"],
  finale: "Here's to another year of your light, your laughter, and us. I love you more than words, more than pictures, more than this whole little website could ever hold.",
};
