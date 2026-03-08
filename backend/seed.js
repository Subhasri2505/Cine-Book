// Run: node seed.js to populate sample data
const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Movie = require('./models/Movie');
const User = require('./models/User');

const sampleMovies = [
  {
    title: "Dune: Part Two",
    description: "Paul Atreides unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family.",
    genre: ["Sci-Fi", "Action", "Adventure"],
    duration: 166,
    language: "English",
    releaseDate: new Date("2024-03-01"),
    poster: "https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg",
    rating: 8.5,
    director: "Denis Villeneuve",
    status: "nowShowing"
  },
  {
    title: "Oppenheimer",
    description: "The story of J. Robert Oppenheimer's role in the development of the atomic bomb during World War II.",
    genre: ["Drama", "History", "Thriller"],
    duration: 180,
    language: "English",
    releaseDate: new Date("2023-07-21"),
    poster: "https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
    rating: 9.0,
    director: "Christopher Nolan",
    status: "nowShowing"
  },
  {
    title: "Deadpool & Wolverine",
    description: "Deadpool and Wolverine must work together to save the Marvel Universe.",
    genre: ["Action", "Comedy", "Superhero"],
    duration: 127,
    language: "English",
    releaseDate: new Date("2024-07-26"),
    poster: "https://image.tmdb.org/t/p/w500/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg",
    rating: 8.0,
    director: "Shawn Levy",
    status: "nowShowing"
  },
  {
    title: "Inside Out 2",
    description: "Joy, Sadness, Anger, Fear, and Disgust are joined by new emotions as Riley navigates the complexities of adolescence.",
    genre: ["Animation", "Comedy", "Drama"],
    duration: 100,
    language: "English",
    releaseDate: new Date("2024-06-14"),
    poster: "https://image.tmdb.org/t/p/w500/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg",
    rating: 7.8,
    director: "Kelsey Mann",
    status: "nowShowing"
  },
  {
    title: "Alien: Romulus",
    description: "A group of young space colonizers come face to face with the most terrifying life form in the universe.",
    genre: ["Horror", "Sci-Fi", "Thriller"],
    duration: 119,
    language: "English",
    releaseDate: new Date("2024-08-16"),
    poster: "https://image.tmdb.org/t/p/w500/b33nnKl1GSFbao4l3fZDDqsMx0F.jpg",
    rating: 7.4,
    director: "Fede Álvarez",
    status: "nowShowing"
  },
  {
    title: "Avatar 3",
    description: "Jake Sully and the Na'vi continue their battle to protect Pandora in a new chapter of the epic saga.",
    genre: ["Sci-Fi", "Action", "Adventure"],
    duration: 180,
    language: "English",
    releaseDate: new Date("2025-12-19"),
    poster: "https://image.tmdb.org/t/p/w500/t6HIqrRAclMCA60NsSmeqe9RmNV.jpg",
    rating: 0,
    director: "James Cameron",
    status: "upcoming"
  }
];

const Show = require('./models/Show');

const generateSeats = () => {
  const seats = [];
  const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  rows.forEach((row, ri) => {
    for (let n = 1; n <= 10; n++) {
      let type = 'regular', price = 180;
      if (ri >= 6) { type = 'vip'; price = 400; }
      else if (ri >= 4) { type = 'premium'; price = 280; }
      seats.push({ row, number: n, type, price, isBooked: false });
    }
  });
  return seats;
};

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  await Movie.deleteMany({});
  const movies = await Movie.insertMany(sampleMovies);
  console.log(`✅ Added ${movies.length} movies`);

  // Create shows for each movie for the next 7 days
  await Show.deleteMany({});
  const theaters = ['PVR Cinemas', 'INOX', 'Cinepolis'];
  const times = ['10:00 AM', '1:30 PM', '4:45 PM', '8:00 PM', '10:45 PM'];

  const showPromises = [];
  movies.forEach(movie => {
    if (movie.status !== 'nowShowing') return;

    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      date.setHours(0, 0, 0, 0);

      theaters.forEach((theater, ti) => {
        // Add 2 random times per theater per day
        const selectedTimes = [...times].sort(() => 0.5 - Math.random()).slice(0, 2);
        selectedTimes.forEach(time => {
          const seats = generateSeats();
          showPromises.push(Show.create({
            movie: movie._id,
            theater,
            screen: `Screen ${ti + 1}`,
            date,
            time,
            seats,
            totalSeats: seats.length,
            availableSeats: seats.length
          }));
        });
      });
    }
  });

  await Promise.all(showPromises);
  console.log(`✅ Added ${showPromises.length} shows for the next 7 days`);

  // Create admin user
  await User.deleteMany({ email: 'admin@cinebook.com' });
  await User.create({ name: 'Admin', email: 'admin@cinebook.com', password: 'admin123', role: 'admin' });
  console.log('✅ Admin user: admin@cinebook.com / admin123');

  mongoose.connection.close();
};

seed().catch(console.error);
