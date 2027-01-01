'use client';

import { useEffect, useState } from 'react';

const DRIVE_VIDEO = 'https://videos.pexels.com/video-files/3065047/3065047-hd_1920_1080_25fps.mp4';

export function VehicleIntroLoader() {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(8);

  useEffect(() => {
    const started = Date.now();
    let frame = 0;
    const tick = window.setInterval(() => {
      setProgress((current) => Math.min(94, current + Math.max(1, (94 - current) * 0.075)));
    }, 90);
    const finish = () => {
      const remaining = Math.max(0, 1500 - (Date.now() - started));
      window.setTimeout(() => {
        setProgress(100);
        window.setTimeout(() => setVisible(false), 420);
      }, remaining);
    };
    if (document.readyState === 'complete') finish();
    else window.addEventListener('load', finish, { once: true });
    const safety = window.setTimeout(() => {
      setProgress(100);
      window.setTimeout(() => setVisible(false), 350);
    }, 3600);
    return () => {
      window.clearInterval(tick);
      window.clearTimeout(safety);
      window.removeEventListener('load', finish);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  if (!visible) return null;
  return (
    <div className="autari-intro" role="status" aria-label="Loading AUTARI showroom">
      <video className="autari-intro__video" autoPlay muted playsInline loop preload="metadata" poster="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1800&q=85">
        <source src={DRIVE_VIDEO} type="video/mp4" />
      </video>
      <div className="autari-intro__shade" />
      <div className="autari-intro__top"><span className="autari-mark">A</span><span>AUTARI</span><span className="autari-intro__tag">THE DRIVE STARTS HERE</span></div>
      <div className="autari-intro__center"><span className="autari-intro__eyebrow">A better way to find your next car</span><strong>Find your <i>way.</i></strong><span className="autari-intro__line">Discover. Compare. Drive.</span></div>
      <div className="autari-intro__bottom"><span>PREPARING YOUR SHOWROOM</span><div className="autari-progress"><span style={{ width: progress + '%' }} /></div><span>{Math.round(progress)}%</span></div>
    </div>
  );
}
