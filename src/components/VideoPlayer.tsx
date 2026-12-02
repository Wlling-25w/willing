import { useRef, useState, useCallback, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, VideoOff } from 'lucide-react';
import { Image } from '@/components/ui/image';
import { logger } from '@lark-apaas/client-toolkit-lite';

interface VideoPlayerProps {
  src: string;
  poster: string;
  title?: string;
  description?: string;
  tags?: string[];
  duration?: string;
}

export default function VideoPlayer({
  src,
  poster,
  title,
  description,
  tags,
  duration = '30s',
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [hasError, setHasError] = useState<boolean>(false);
  const [showControls, setShowControls] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(0);

  const handlePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    // 已处于错误状态，直接返回不再重试
    if (hasError || video.error) return;

    if (video.paused) {
      try {
        const playPromise = video.play();
        if (playPromise !== undefined && typeof playPromise.then === 'function') {
          playPromise
            .then(() => {
              setIsPlaying(true);
            })
            .catch(() => {
              // 播放失败（格式不支持 / 自动播放限制等），静默降级
              setIsPlaying(false);
              setHasError(true);
            });
        } else {
          setIsPlaying(true);
        }
      } catch (err) {
        // 同步抛出兜底
        setIsPlaying(false);
        setHasError(true);
      }
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }, [hasError]);

  const handleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  }, []);

  const handleFullscreen = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      container.requestFullscreen?.();
    }
  }, []);

  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    setCurrentTime(video.currentTime);
  }, []);

  const handleLoadedMetadata = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    setTotalDuration(video.duration);
  }, []);

  const handleEnded = useCallback(() => {
    setIsPlaying(false);
    setCurrentTime(0);
  }, []);

  const handleError = useCallback(() => {
    setHasError(true);
    setIsPlaying(false);
  }, []);

  const handleSeek = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const video = videoRef.current;
      const bar = e.currentTarget;
      if (!video || !bar) return;
      const rect = bar.getBoundingClientRect();
      const percent = (e.clientX - rect.left) / rect.width;
      video.currentTime = percent * video.duration;
    },
    [],
  );

  const formatTime = (sec: number) => {
    if (!sec || isNaN(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const progressPercent =
    totalDuration > 0 ? (currentTime / totalDuration) * 100 : 0;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    return () => {
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
    };
  }, []);

  return (
    <div className="w-full space-y-4">
      {/* 标题信息 */}
      {(title || description || tags) && (
        <div className="space-y-3">
          <h3 className="text-2xl md:text-3xl font-black tracking-tight">
            {title}
          </h3>
          {description && (
            <p className="text-sm md:text-base text-muted-foreground max-w-3xl leading-relaxed">
              {description}
            </p>
          )}
          {tags && tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 text-xs rounded-full bg-primary/10 text-primary border border-primary/30"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 视频播放器 */}
      <div
        ref={containerRef}
        className="relative w-full aspect-video rounded-2xl overflow-hidden bg-card border border-primary/20 shadow-[0_0_40px_hsl(272_78%_62%_/_0.15)] group cursor-pointer"
        onClick={handlePlay}
        onMouseEnter={() => setShowControls(true)}
        onMouseLeave={() => !isPlaying && setShowControls(false)}
      >
        {/* 视频元素（仅非错误源才渲染，从物理上杜绝 aka 短链产生视频错误） */}
        {!hasError && (
          <video
            ref={videoRef}
            src={src}
            poster={poster}
            preload="metadata"
            playsInline
            controlsList="nodownload noplaybackrate"
            disablePictureInPicture
            onContextMenu={(e) => e.preventDefault()}
            className="w-full h-full object-cover"
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onEnded={handleEnded}
            onError={handleError}
            onClick={(e) => e.stopPropagation()}
          />
        )}

        {/* 封面遮罩 + 播放按钮（未播放时显示） */}
        {!isPlaying && !hasError && (
          <>
            <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-background/20 to-background/30" />
            <div className="absolute inset-0 flex items-center justify-center">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePlay();
                }}
                className="relative size-16 md:size-20 rounded-full bg-[rgba(12_8_28_0.55)] border border-white/30 flex items-center justify-center text-white shadow-[0_0_30px_rgba(199_125_255_0.4)] hover:bg-primary/80 hover:border-primary hover:scale-110 hover:shadow-[0_0_50px_rgba(199_125_255_0.6)] transition-all duration-300 animate-pulse"
                aria-label="播放视频"
              >
                <Play className="size-6 md:size-8 ml-1 fill-current" />
              </button>
            </div>
            {/* 时长标签 */}
            <div className="absolute bottom-4 right-4 px-3 py-1 rounded-full bg-[rgba(12_8_28_0.8)] text-xs text-foreground/90 border border-white/10">
              {duration}
            </div>
          </>
        )}

        {/* 加载失败：柔和提示，保留封面观感 */}
        {hasError && (
          <div className="absolute inset-0 cursor-default">
            <Image
              src={poster}
              alt={title ?? ''}
              className="w-full h-full object-cover opacity-70"
            />
            <div className="absolute inset-0 bg-background/30 backdrop-blur-[2px] flex flex-col items-center justify-center gap-3 text-center px-4">
              <VideoOff className="size-8 text-foreground/70" />
              <div className="text-center">
                <p className="text-sm font-medium text-foreground/90">暂无法播放</p>
                <p className="text-xs text-muted-foreground mt-1 font-mono max-w-md truncate">
                  {src}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 自定义控件（播放中且鼠标悬停时显示） */}
        {isPlaying && !hasError && (showControls || true) && (
          <div
            className="absolute bottom-0 left-0 right-0 p-3 md:p-4 bg-gradient-to-t from-background/90 via-background/50 to-transparent"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 进度条 */}
            <div
              className="w-full h-1.5 bg-white/20 rounded-full cursor-pointer mb-3 group/progress"
              onClick={handleSeek}
            >
              <div
                className="h-full bg-primary rounded-full relative"
                style={{ width: `${progressPercent}%` }}
              >
                <div className="absolute right-0 top-1/2 -translate-y-1/2 size-3 bg-primary rounded-full shadow-[0_0_8px_rgba(199_125_255_0.8)] opacity-0 group-hover/progress:opacity-100 transition-opacity" />
              </div>
            </div>

            {/* 控件按钮行 */}
            <div className="flex items-center justify-between text-white">
              <div className="flex items-center gap-2 md:gap-3">
                {/* 播放/暂停 */}
                <button
                  type="button"
                  onClick={handlePlay}
                  className="size-8 md:size-9 rounded-full bg-white/10 hover:bg-primary/80 flex items-center justify-center transition-colors"
                  aria-label={isPlaying ? '暂停' : '播放'}
                >
                  {isPlaying ? (
                    <Pause className="size-4 md:size-5" />
                  ) : (
                    <Play className="size-4 md:size-5 ml-0.5" />
                  )}
                </button>

                {/* 时间 */}
                <span className="text-xs tabular-nums text-white/80">
                  {formatTime(currentTime)} / {formatTime(totalDuration)}
                </span>
              </div>

              <div className="flex items-center gap-2 md:gap-3">
                {/* 静音 */}
                <button
                  type="button"
                  onClick={handleMute}
                  className="size-8 md:size-9 rounded-full bg-white/10 hover:bg-primary/80 flex items-center justify-center transition-colors"
                  aria-label={isMuted ? '取消静音' : '静音'}
                >
                  {isMuted ? (
                    <VolumeX className="size-4 md:size-5" />
                  ) : (
                    <Volume2 className="size-4 md:size-5" />
                  )}
                </button>

                {/* 全屏 */}
                <button
                  type="button"
                  onClick={handleFullscreen}
                  className="size-8 md:size-9 rounded-full bg-white/10 hover:bg-primary/80 flex items-center justify-center transition-colors hidden md:flex"
                  aria-label="全屏"
                >
                  <Maximize className="size-4 md:size-5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
