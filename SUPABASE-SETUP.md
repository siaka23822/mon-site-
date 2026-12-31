# Configuration du partage Supabase

L’application utilise l’URL du projet et la clé `anon`/publishable côté navigateur. Ne mettez jamais la clé `service_role` dans ce dépôt.

1. Créez un projet Supabase et activez l’authentification par e-mail et mot de passe.
2. Dans **SQL Editor**, exécutez `supabase-schema.sql`.
3. Copiez l’URL du projet et la clé publique `anon`/publishable dans `supabase-config.js`.
4. Publiez les fichiers. Chaque utilisateur crée son compte depuis l’application. Ajoutez ensuite son adresse e-mail en minuscules dans `public.team_members` via **Table Editor** ; seul un membre ajouté peut consulter les commandes et la messagerie.
5. Les appareils synchronisent les commandes dès leur connexion ; la messagerie se rafraîchit périodiquement.

Les commandes déjà présentes uniquement dans le stockage local ne sont pas importées automatiquement dans le nouveau projet. L’historique conserve les commandes terminées lorsqu’elles sont retirées de l’écran principal. Les commandes et messages sont partagés entre les membres autorisés ; les réglages d’apparence restent locaux à chaque appareil.
