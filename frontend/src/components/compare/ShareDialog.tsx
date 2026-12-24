import { useEffect, useRef, useState } from 'react';
import { Check, Download, Link2, Send } from 'lucide-react';
import { toast } from 'sonner';
import { useFarSeries } from '@/components/scene/useFarSeries';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { useThemeStore } from '@/stores/themeStore';
import type { Comparison } from '@/types';
import { PICTURE, sharePicture } from './share-picture';

interface ShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  answer: Comparison;
  /** Its days in words, as the sentence on screen says them. */
  bought: string;
  sold: string | null;
  /** The whole sentence, sent along with the picture. */
  title: string;
  /** Where the wish already lives, if it was saved. */
  link: string | null;
  /** Saves the wish and gives its address. */
  onLink: () => Promise<string | null>;
  /** File name of the picture, without its ending. */
  name: string;
}

/** The wish as a picture and as a link: what someone sends is what they see here. */
export function ShareDialog(props: ShareDialogProps) {
  const { open, onOpenChange } = props;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        className="max-w-[min(46rem,calc(100vw-2rem))] p-4 sm:p-6"
      >
        <ShareBody {...props} />
      </DialogContent>
    </Dialog>
  );
}

function ShareBody({ answer, bought, sold, title, link, onLink, name }: ShareDialogProps) {
  const theme = useThemeStore((state) => state.resolvedTheme);
  const far = useFarSeries(answer.symbolA, answer.symbolB);
  const [picture, setPicture] = useState<{ url: string; file: File } | null>(null);
  const [copied, setCopied] = useState(false);
  const [working, setWorking] = useState(false);

  useEffect(() => {
    let gone = false;
    let url = '';
    sharePicture(answer, { bought, sold }, far)
      .then((canvas) => new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png')))
      .then((blob) => {
        if (gone || !blob) return;
        url = URL.createObjectURL(blob);
        setPicture({ url, file: new File([blob], `${name}.png`, { type: 'image/png' }) });
      })
      .catch(() => !gone && toast.error('Resim hazırlanamadı'));
    return () => {
      gone = true;
      if (url) URL.revokeObjectURL(url);
    };
    // A theme change repaints the picture in the other sky.
  }, [answer, bought, far, name, sold, theme]);

  const settle = useRef(0);
  useEffect(() => () => window.clearTimeout(settle.current), []);

  const copy = async () => {
    // Saving takes a moment, and a phone only lets go of its clipboard right
    // after a tap: it gets a promise of the address instead of the address.
    let address = link;
    const soon = link ? Promise.resolve(link) : onLink();
    setWorking(true);
    try {
      if (!link && typeof ClipboardItem !== 'undefined') {
        const text = soon.then((made) => {
          address = made;
          if (!made) throw new Error('no address');
          return new Blob([made], { type: 'text/plain' });
        });
        await navigator.clipboard.write([new ClipboardItem({ 'text/plain': text })]);
      } else {
        address = await soon;
        if (!address) return;
        await navigator.clipboard.writeText(address);
      }
      setCopied(true);
      settle.current = window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Without an address the saving failed, and that has been said already.
      address ??= await soon.catch(() => null);
      if (address) toast.error('Bağlantı kopyalanamadı', { description: address });
    } finally {
      setWorking(false);
    }
  };

  const sendable =
    picture !== null && Boolean(navigator.canShare?.({ files: [picture.file], text: title }));
  const send = async () => {
    if (!picture) return;
    try {
      await navigator.share({
        files: [picture.file],
        text: title,
        ...(link && { url: link }),
      });
    } catch (error) {
      // Closing the system sheet is not a failure.
      if ((error as Error).name !== 'AbortError') toast.error('Resim gönderilemedi');
    }
  };

  return (
    <div className="grid gap-5 sm:grid-cols-[17rem_1fr] sm:gap-8">
      <div
        className="scene overflow-hidden rounded-2xl border border-border max-sm:mx-auto max-sm:w-[min(100%,15.5rem)]"
        style={{ aspectRatio: `${PICTURE.width} / ${PICTURE.height}` }}
      >
        {picture && (
          <img
            src={picture.url}
            alt={title}
            width={PICTURE.width}
            height={PICTURE.height}
            className="h-full w-full animate-fade-in"
          />
        )}
      </div>
      <div className="flex flex-col sm:py-3">
        <DialogTitle className="display text-2xl sm:pr-6 sm:text-3xl">
          Keşkenizi Paylaşın
        </DialogTitle>
        <p className="mt-2 text-sm text-muted-foreground">
          Bağlantıyı açan, üye olmadan bütün hesabı görür.
        </p>
        <div className="mt-5 flex flex-col gap-2 sm:mt-auto">
          {sendable && (
            <Button size="lg" onClick={() => void send()}>
              <Send className="h-4 w-4" aria-hidden="true" />
              Gönder
            </Button>
          )}
          <Button
            size="lg"
            variant={sendable ? 'outline' : 'default'}
            loading={working}
            onClick={() => void copy()}
          >
            {!working &&
              (copied ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Link2 className="h-4 w-4" aria-hidden="true" />
              ))}
            {copied ? 'Bağlantı Kopyalandı' : 'Bağlantıyı Kopyala'}
          </Button>
          {!sendable && (
            <Button size="lg" variant="outline" disabled={!picture} asChild>
              <a href={picture?.url} download={`${name}.png`}>
                <Download className="h-4 w-4" aria-hidden="true" />
                Resmi İndir
              </a>
            </Button>
          )}
          {!link && (
            <p className="text-sm text-muted-foreground">
              Bağlantı alınca bu keşke listenize kaydedilir.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
