-- MySQL dump 10.13  Distrib 8.4.3, for Win64 (x86_64)
--
-- Host: localhost    Database: smartspense
-- ------------------------------------------------------
-- Server version	5.5.5-10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Dumping data for table `budgets`
--

LOCK TABLES `budgets` WRITE;
/*!40000 ALTER TABLE `budgets` DISABLE KEYS */;
/*!40000 ALTER TABLE `budgets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,NULL,'Salary','income','wallet',NULL,NULL,'2026-12-21 11:36:53','2026-12-21 11:36:53',NULL),(2,NULL,'Business','income','briefcase',NULL,NULL,'2026-12-21 11:36:53','2026-12-21 11:36:53',NULL),(3,NULL,'Investment','income','trending-up',NULL,NULL,'2026-12-21 11:36:53','2026-12-21 11:36:53',NULL),(4,NULL,'Gift','income','gift',NULL,NULL,'2026-12-21 11:36:53','2026-12-21 11:36:53',NULL),(5,NULL,'Other Income','income','plus-circle',NULL,NULL,'2026-12-21 11:36:53','2026-12-21 11:36:53',NULL),(6,NULL,'Food','expense','utensils',NULL,NULL,'2026-12-21 11:36:53','2026-12-21 11:36:53',NULL),(7,NULL,'Transportation','expense','car',NULL,NULL,'2026-12-21 11:36:53','2026-12-21 11:36:53',NULL),(8,NULL,'Shopping','expense','shopping-bag',NULL,NULL,'2026-12-21 11:36:53','2026-12-21 11:36:53',NULL),(9,NULL,'Education','expense','book-open',NULL,NULL,'2026-12-21 11:36:53','2026-12-21 11:36:53',NULL),(10,NULL,'Bills','expense','receipt',NULL,NULL,'2026-12-21 11:36:53','2026-12-21 11:36:53',NULL),(11,NULL,'Entertainment','expense','gamepad-2',NULL,NULL,'2026-12-21 11:36:53','2026-12-21 11:36:53',NULL),(12,NULL,'Health','expense','heart-pulse',NULL,NULL,'2026-12-21 11:36:53','2026-12-21 11:36:53',NULL),(13,NULL,'Housing','expense','house',NULL,NULL,'2026-12-21 11:36:53','2026-12-21 11:36:53',NULL),(14,NULL,'Other Expense','expense','circle-ellipsis',NULL,NULL,'2026-12-21 11:36:53','2026-12-21 11:36:53',NULL);
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `failed_jobs`
--

LOCK TABLES `failed_jobs` WRITE;
/*!40000 ALTER TABLE `failed_jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `failed_jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `media`
--

LOCK TABLES `media` WRITE;
/*!40000 ALTER TABLE `media` DISABLE KEYS */;
/*!40000 ALTER TABLE `media` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES (1,'2014_10_12_000000_create_users_table',1),(2,'2014_10_12_100000_create_password_reset_tokens_table',1),(3,'2019_08_19_000000_create_failed_jobs_table',1),(4,'2019_12_14_000001_create_personal_access_tokens_table',1),(5,'2026_12_14_050001_create_user_settings_table',1),(6,'2026_12_14_050002_create_wallets_table',1),(7,'2026_12_14_050003_create_categories_table',1),(8,'2026_12_14_050004_create_transactions_table',1),(9,'2026_12_14_050005_create_transfers_table',1),(10,'2026_12_14_050006_create_media_table',1),(11,'2026_12_14_050007_create_transaction_media_table',1),(12,'2026_12_14_050008_create_budgets_table',1),(13,'2026_12_14_050009_create_recurring_transactions_table',1),(14,'2026_12_14_050010_create_notifications_table',1);
/*!40000 ALTER TABLE `migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `personal_access_tokens`
--

LOCK TABLES `personal_access_tokens` WRITE;
/*!40000 ALTER TABLE `personal_access_tokens` DISABLE KEYS */;
INSERT INTO `personal_access_tokens` VALUES (1,'App\\Models\\User',1,'smartspense-web','01c62368aeb7707998cb1604d44b9d9dfdb2203c1e76ff56770d11a77dc11ca2','[\"*\"]','2026-12-21 11:40:45',NULL,'2026-12-21 11:38:12','2026-12-21 11:40:45');
/*!40000 ALTER TABLE `personal_access_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `recurring_transactions`
--

LOCK TABLES `recurring_transactions` WRITE;
/*!40000 ALTER TABLE `recurring_transactions` DISABLE KEYS */;
/*!40000 ALTER TABLE `recurring_transactions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `transaction_media`
--

LOCK TABLES `transaction_media` WRITE;
/*!40000 ALTER TABLE `transaction_media` DISABLE KEYS */;
/*!40000 ALTER TABLE `transaction_media` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `transactions`
--

LOCK TABLES `transactions` WRITE;
/*!40000 ALTER TABLE `transactions` DISABLE KEYS */;
INSERT INTO `transactions` VALUES (1,1,1,'income',1000000.00,NULL,'Test salary income','2026-12-15 09:00:00','2026-12-21 11:36:53','2026-12-21 11:36:53',NULL),(2,1,6,'expense',75000.00,NULL,'Test food expense','2026-12-15 09:00:00','2026-12-21 11:36:53','2026-12-21 11:36:53',NULL),(3,1,NULL,'transfer',200000.00,NULL,'Test transfer to Bank BCA','2026-12-15 09:00:00','2026-12-21 11:36:53','2026-12-21 11:36:53',NULL),(4,2,NULL,'transfer',200000.00,NULL,'Test transfer from Cash','2026-12-15 09:00:00','2026-12-21 11:36:53','2026-12-21 11:36:53',NULL),(5,2,NULL,'adjustment',50000.00,'increase','Test balance adjustment','2026-12-15 09:00:00','2026-12-21 11:36:53','2026-12-21 11:36:53',NULL);
/*!40000 ALTER TABLE `transactions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `transfers`
--

LOCK TABLES `transfers` WRITE;
/*!40000 ALTER TABLE `transfers` DISABLE KEYS */;
INSERT INTO `transfers` VALUES (1,3,4,1,2,200000.00,'Test transfer Cash to Bank BCA','2026-12-15 09:00:00','2026-12-21 11:36:53','2026-12-21 11:36:53');
/*!40000 ALTER TABLE `transfers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `user_settings`
--

LOCK TABLES `user_settings` WRITE;
/*!40000 ALTER TABLE `user_settings` DISABLE KEYS */;
INSERT INTO `user_settings` VALUES (1,1,'IDR','Asia/Jakarta','DD/MM/YYYY',1,'today','system','2026-12-21 11:36:53','2026-12-21 11:36:53');
/*!40000 ALTER TABLE `user_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Demo User','demo@smartspense.test',NULL,'$2y$12$SWL2FiVEUbnfAQvSwwZNFuXB3v5vT4aMCjuKYGEwebn7BGvT5pmAW',NULL,'2026-12-21 11:36:53','2026-12-21 11:36:53');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `wallets`
--

LOCK TABLES `wallets` WRITE;
/*!40000 ALTER TABLE `wallets` DISABLE KEYS */;
INSERT INTO `wallets` VALUES (1,1,'Cash','cash',500000.00,1225000.00,'#22C55E','wallet',NULL,1,0,'2026-12-21 11:36:53','2026-12-21 11:36:53',NULL),(2,1,'Bank BCA','bank',2000000.00,2250000.00,'#3B82F6','building',NULL,0,0,'2026-12-21 11:36:53','2026-12-21 11:36:53',NULL);
/*!40000 ALTER TABLE `wallets` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-22  1:46:24
