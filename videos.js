/*
  VOS VIDÉOS : c'est le seul fichier à modifier.

  src    : un lien YouTube (vidéo ou Short), un lien Facebook public (Reel ou vidéo),
           un lien TikTok complet (https://www.tiktok.com/@compte/video/..., il s'ouvre sur TikTok), ou un fichier MP4 déposé dans le dossier "videos".
           Exemples : 'https://youtu.be/XXXXXXXXXXX'   ou   'videos/showreel.mp4'
  titre  : facultatif, remplace le titre affiché sur la page.
  poster : facultatif, une image de couverture, par exemple 'images/ma-miniature.jpg'.
           Conseillé pour Facebook et TikTok, dont la miniature n'est pas récupérée toute seule.
           Sa forme (verticale ou horizontale) règle le cadre de la vidéo.

  Tant que src est vide, la page affiche une photo provisoire et « Vidéo bientôt en ligne ».
*/
window.VIDEOS = {
  // Banc de montage, format 16:9
  showreel:  { src: 'videos/showreel.mp4', titre: '', poster: 'images/showreel.jpg' },
  football:  { src: 'https://youtu.be/wd8fpiy8aJc', titre: '', poster: 'https://i.ytimg.com/vi/wd8fpiy8aJc/maxresdefault.jpg' },
  riahi:     { src: 'videos/marwen-riahi.mp4', titre: '', poster: 'images/marwen-riahi.jpg' },

  // Formats courts, format vertical 9:16
  court1:    { src: 'https://www.tiktok.com/@hechhtech/video/7512524982665121046', titre: 'Réparer l’écran bleu, 1,8 M de vues', poster: 'images/tech-1.jpg' },
  court2:    { src: 'https://www.tiktok.com/@hechhtech/video/7520966035026087170', titre: '6 façons d’accélérer un PC, 207,3 k vues', poster: 'images/tech-2.jpg' },
  court3:    { src: 'https://www.tiktok.com/@hechhtech/video/7513864499825216790', titre: 'Installer Windows sans clé USB, 197,4 k vues', poster: 'images/tech-3.jpg' },
  court4:    { src: 'https://www.tiktok.com/@hechhtech/video/7543247367961611542', titre: 'Windows 11 sur un vieux PC, 138,7 k vues', poster: 'images/tech-4.jpg' },
  court5:    { src: 'https://www.tiktok.com/@hechhtech/video/7537300036296707350', titre: '6 astuces Windows, 129,3 k vues', poster: 'images/tech-5.jpg' },
};
