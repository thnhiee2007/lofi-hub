-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Oct 30, 2026 at 07:24 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `lofi_hub`
--

-- --------------------------------------------------------

--
-- Table structure for table `play_history`
--

CREATE TABLE `play_history` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `track_id` int(10) UNSIGNED NOT NULL,
  `genre` varchar(50) DEFAULT NULL,
  `played_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `play_history`
--

INSERT INTO `play_history` (`id`, `user_id`, `track_id`, `genre`, `played_at`) VALUES
(95, 2, 1, 'beats', '2026-06-22 09:38:25'),
(96, 2, 7, 'chill', '2026-06-22 09:38:34'),
(97, 2, 1, 'beats', '2026-06-22 09:38:39'),
(98, 2, 1, 'beats', '2026-06-22 09:38:52'),
(99, 2, 1, 'beats', '2026-06-24 07:06:13'),
(100, 2, 1, 'beats', '2026-06-24 07:06:34'),
(101, 2, 1, 'beats', '2026-06-24 07:06:38'),
(102, 2, 1, 'beats', '2026-06-24 07:06:40'),
(103, 2, 3, 'beats', '2026-06-24 07:07:11'),
(104, 2, 1, 'beats', '2026-06-24 07:07:20'),
(105, 4, 1, 'beats', '2026-06-25 08:08:44'),
(106, 4, 1, 'beats', '2026-06-25 08:08:47'),
(107, 4, 5, 'chill', '2026-06-25 08:08:55'),
(108, 4, 5, 'chill', '2026-06-25 08:08:58'),
(109, 4, 1, 'beats', '2026-06-25 08:09:02'),
(110, 4, 1, 'beats', '2026-06-25 08:09:03'),
(111, 4, 1, 'beats', '2026-06-25 08:10:50'),
(112, 2, 1, 'beats', '2026-06-25 08:12:56');

-- --------------------------------------------------------

--
-- Table structure for table `study_sessions`
--

CREATE TABLE `study_sessions` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `started_at` datetime NOT NULL,
  `ended_at` datetime DEFAULT NULL,
  `duration_seconds` int(11) DEFAULT 0,
  `completed` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `study_sessions`
--

INSERT INTO `study_sessions` (`id`, `user_id`, `started_at`, `ended_at`, `duration_seconds`, `completed`) VALUES
(1, 2, '2026-05-15 12:09:41', '2026-05-15 12:10:10', 24, 0),
(2, 2, '2026-05-15 18:37:34', '2026-05-15 18:37:44', 10, 1),
(3, 2, '2026-05-15 18:37:56', '2026-05-15 18:38:06', 10, 1),
(4, 3, '2026-05-15 19:55:24', '2026-05-15 19:55:34', 10, 1),
(5, 3, '2026-05-15 19:55:58', '2026-05-15 19:56:11', 10, 0),
(6, 2, '2026-05-15 22:23:55', '2026-05-15 22:24:05', 10, 1),
(7, 2, '2026-05-16 08:32:27', '2026-05-16 08:32:37', 10, 1),
(8, 2, '2026-05-21 14:06:41', '2026-05-21 14:06:51', 10, 1),
(9, 2, '2026-05-21 20:58:54', '2026-05-21 20:59:04', 10, 1),
(10, 2, '2026-06-01 13:39:09', '2026-06-01 13:39:19', 10, 1),
(11, 2, '2026-06-22 09:39:10', '2026-06-22 09:39:30', 20, 1);

-- --------------------------------------------------------

--
-- Table structure for table `tracks`
--

CREATE TABLE `tracks` (
  `id` int(10) UNSIGNED NOT NULL,
  `title` varchar(150) NOT NULL,
  `artist` varchar(100) DEFAULT 'Unknown',
  `genre` varchar(50) DEFAULT 'chill',
  `file_path` varchar(255) NOT NULL,
  `cover` varchar(255) DEFAULT NULL,
  `duration` int(11) DEFAULT 0,
  `sort_order` int(11) DEFAULT 0,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `tracks`
--

INSERT INTO `tracks` (`id`, `title`, `artist`, `genre`, `file_path`, `cover`, `duration`, `sort_order`, `created_at`) VALUES
(1, 'Chill Boom Bap', 'Philanthrope', 'beats', 'music/chillboombap.mp3', 'covers/chillboombap.jpg', 113, 1, '2026-05-06 09:03:36'),
(2, 'Softly As A Morning Sunrise', 'Pandrezz', 'beats', 'music/softlyasamorningsunrise.mp3', 'covers/softlyasamorningsunrise.jpg', 175, 2, '2026-05-06 09:03:36'),
(3, 'Beat Tape', 'Idealism', 'beats', 'music/beattape.mp3', 'covers/beattape.jpg', 143, 3, '2026-05-06 09:03:36'),
(4, 'Affection', 'Jinsang', 'beats', 'music/affection.mp3', 'covers/affection.jpg', 120, 4, '2026-05-06 09:03:36'),
(5, 'Attached', 'kudasaibeats', 'chill', 'music/attached.mp3', 'covers/attached.jpg', 162, 5, '2026-05-06 09:03:36'),
(6, 'Within', 'Leavv', 'chill', 'music/within.mp3', 'covers/within.jpg', 162, 6, '2026-05-06 09:03:36'),
(7, 'Snowfall', 'Øneheart', 'chill', 'music/snowfall.mp3', 'covers/snowfall.jpg', 122, 7, '2026-05-06 09:03:36'),
(8, 'Monday Loop', 'tomppa', 'chill', 'music/mondayloop.mp3', 'covers/mondayloop.jpg', 307, 8, '2026-05-06 09:03:36'),
(9, 'Moonlight Romance', 'Jinsang', 'jazz', 'music/moonlightromance.mp3', 'covers/moonlightromance.jpg', 186, 9, '2026-05-06 09:03:36'),
(10, 'Late Night Jazz', 'Idealism', 'jazz', 'music/latenightjazz.mp3', 'covers/latenightjazz.jpg', 290, 10, '2026-05-06 09:03:36'),
(11, 'Comfort Zone', 'Moods', 'jazz', 'music/comfortzone.mp3', 'covers/comfortzone.jpg', 375, 11, '2026-05-06 09:03:36'),
(12, 'Luv(sic) Part 3', 'Nujabes', 'jazz', 'music/luvsicpt3.mp3', 'covers/luvsicpt3.jpg', 374, 12, '2026-05-06 09:03:36'),
(13, 'Lofi Rain Beat', 'Lofi Girl', 'rain', 'music/lofirainbeat.mp3', 'covers/lofirainbeat.jpg', 165, 13, '2026-05-06 09:03:36'),
(14, 'Rainy Day', 'Kupla', 'rain', 'music/rainyday.mp3', 'covers/rainyday.jpg', 188, 14, '2026-05-06 09:03:36'),
(15, 'Coffee Rain', 'ChilledCow', 'rain', 'music/coffeerain.mp3', 'covers/coffeerain.jpg', 172, 15, '2026-05-06 09:03:36'),
(16, 'Raindrops', 'Kupla', 'rain', 'music/raindrops.mp3', NULL, 203, 16, '2026-05-06 09:03:36'),
(17, 'last time', 'idealism', 'night', 'music/lasttime.mp3', NULL, 171, 17, '2026-05-06 09:03:36'),
(18, 'City Lights', 'Jinsang', 'night', 'music/citylights.mp3', NULL, 196, 18, '2026-05-06 09:03:36'),
(19, 'Midnight Drive', 'Barradeen', 'night', 'music/midnightdrive.mp3', NULL, 223, 19, '2026-05-06 09:03:36'),
(20, 'Neon Lights', 'Chill Music', 'night', 'music/neonlights.mp3', NULL, 187, 20, '2026-05-06 09:03:36'),
(21, 'Moonlight', 'Jinsang', 'piano', 'music/moonlight.mp3', 'covers/moonlight.jpg', 192, 21, '2026-05-06 09:03:36'),
(22, 'Moonlight Reprise', 'Kai Engle', 'piano', 'music/moonlightreprise.mp3', NULL, 182, 22, '2026-05-06 09:03:36'),
(23, 'watashi no uso', '「your lie in april」', 'piano', 'music/watashinouso.mp3', NULL, 203, 23, '2026-05-06 09:03:36'),
(24, 'THANATOS', 'Eva', 'piano', 'music/thanatos.mp3', NULL, 199, 24, '2026-05-06 09:03:36'),
(25, 'West Lake', 'Saib', 'nature', 'music/westlake.mp3', 'covers/westlake.jpg', 258, 25, '2026-05-06 09:03:36'),
(26, 'Seasons', 'Aso', 'nature', 'music/seasons.mp3', 'covers/seasons.jpg', 256, 26, '2026-05-06 09:03:36'),
(27, 'Riverside', 'Kokoro', 'nature', 'music/riverside.mp3', 'covers/riverside.jpg', 169, 27, '2026-05-06 09:03:36'),
(28, 'Reminiscene', 'Flavour Fluffy', 'nature', 'music/reminiscene.mp3', 'covers/reminiscene.jpg', 152, 28, '2026-05-06 09:03:36');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(10) UNSIGNED NOT NULL,
  `username` varchar(50) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `avatar` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  `last_login` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `email`, `password`, `avatar`, `created_at`, `last_login`) VALUES
(1, 'testuser', 'test@gmail.com', '$2y$12$KHFRhMNEwCnbYoSo5XolMuUz5iNPtSPjZNO9PQbH7ht3jSp99o1.S', NULL, '2026-05-05 12:31:10', '2026-05-05 12:32:22'),
(2, 'thnhiee2007', 'thaonhi12042204@gmail.com', '$2y$12$h9t7UaYtj7jiy2PN69wph.bEql5oBQ/.LmOkcq7NdKnrOfYsHDVqG', NULL, '2026-05-05 19:53:55', '2026-06-25 08:36:31'),
(3, 'juliee', 'thuybnd.25it@vku.udn.vn', '$2y$12$o7akzjWb.QAobWWGxZImSuvurimNeN68LBm0.JJZOu7OKidp5upga', NULL, '2026-05-15 19:53:57', NULL),
(4, '4ps', '4ps2026@gmail.com', '$2y$12$IXCu/D71P/bi1o6oCdlkHO.lYo4tCH.1xoOYEybpZO35fq83qNwJ.', NULL, '2026-06-25 07:54:22', '2026-06-25 08:08:06');

-- --------------------------------------------------------

--
-- Table structure for table `user_favorites`
--

CREATE TABLE `user_favorites` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `track_id` int(10) UNSIGNED NOT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `user_favorites`
--

INSERT INTO `user_favorites` (`id`, `user_id`, `track_id`, `created_at`) VALUES
(13, 4, 3, '2026-06-25 08:08:53'),
(14, 4, 4, '2026-06-25 08:08:54'),
(15, 4, 5, '2026-06-25 08:08:56');

-- --------------------------------------------------------

--
-- Table structure for table `user_playlists`
--

CREATE TABLE `user_playlists` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `user_playlists`
--

INSERT INTO `user_playlists` (`id`, `user_id`, `name`, `description`, `created_at`) VALUES
(9, 2, 'abc', 'cba', '2026-06-24 07:06:27'),
(10, 4, 'abcd', '1234', '2026-06-25 08:08:20');

-- --------------------------------------------------------

--
-- Table structure for table `user_playlist_tracks`
--

CREATE TABLE `user_playlist_tracks` (
  `id` int(10) UNSIGNED NOT NULL,
  `playlist_id` int(10) UNSIGNED NOT NULL,
  `track_id` int(10) UNSIGNED NOT NULL,
  `added_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `user_playlist_tracks`
--

INSERT INTO `user_playlist_tracks` (`id`, `playlist_id`, `track_id`, `added_at`) VALUES
(14, 9, 1, '2026-06-24 07:06:31'),
(15, 9, 2, '2026-06-24 07:06:33'),
(16, 10, 1, '2026-06-25 08:08:34'),
(17, 10, 10, '2026-06-25 08:08:39');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `play_history`
--
ALTER TABLE `play_history`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `track_id` (`track_id`);

--
-- Indexes for table `study_sessions`
--
ALTER TABLE `study_sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `tracks`
--
ALTER TABLE `tracks`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `user_favorites`
--
ALTER TABLE `user_favorites`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_fav` (`user_id`,`track_id`),
  ADD KEY `track_id` (`track_id`);

--
-- Indexes for table `user_playlists`
--
ALTER TABLE `user_playlists`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `user_playlist_tracks`
--
ALTER TABLE `user_playlist_tracks`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_track` (`playlist_id`,`track_id`),
  ADD KEY `track_id` (`track_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `play_history`
--
ALTER TABLE `play_history`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=113;

--
-- AUTO_INCREMENT for table `study_sessions`
--
ALTER TABLE `study_sessions`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `tracks`
--
ALTER TABLE `tracks`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=29;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `user_favorites`
--
ALTER TABLE `user_favorites`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `user_playlists`
--
ALTER TABLE `user_playlists`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `user_playlist_tracks`
--
ALTER TABLE `user_playlist_tracks`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `play_history`
--
ALTER TABLE `play_history`
  ADD CONSTRAINT `play_history_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `play_history_ibfk_2` FOREIGN KEY (`track_id`) REFERENCES `tracks` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `study_sessions`
--
ALTER TABLE `study_sessions`
  ADD CONSTRAINT `study_sessions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_favorites`
--
ALTER TABLE `user_favorites`
  ADD CONSTRAINT `user_favorites_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `user_favorites_ibfk_2` FOREIGN KEY (`track_id`) REFERENCES `tracks` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_playlists`
--
ALTER TABLE `user_playlists`
  ADD CONSTRAINT `user_playlists_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_playlist_tracks`
--
ALTER TABLE `user_playlist_tracks`
  ADD CONSTRAINT `user_playlist_tracks_ibfk_1` FOREIGN KEY (`playlist_id`) REFERENCES `user_playlists` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `user_playlist_tracks_ibfk_2` FOREIGN KEY (`track_id`) REFERENCES `tracks` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
