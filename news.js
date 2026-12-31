// Keep the six-month window rolling between static site builds.
{
  const news = document.getElementById('news');
  const archive = news.querySelector('.news-archive');
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const cutoff = first.getFullYear() + '-' + String(first.getMonth() + 1).padStart(2, '0');
  for (const row of news.querySelectorAll('.record')) {
    if (row.querySelector('time').dateTime < cutoff) archive.append(row);
    else news.insertBefore(row, archive);
  }
  archive.hidden = !archive.querySelector('.record');
}
