import { useEffect } from 'react';
import { Check, Compass, Download, Menu, Plus, Share, Smartphone, X } from 'lucide-react';

interface InstallHelpModalProps {
  isIos: boolean;
  onClose: () => void;
}

export function InstallHelpModal({ isIos, onClose }: InstallHelpModalProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    document.body.classList.add('modal-open');
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.classList.remove('modal-open');
    };
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal install-help-modal" role="dialog" aria-modal="true" aria-labelledby="install-help-title">
        <div className="modal-header">
          <div className="modal-title-wrap"><span className="modal-icon"><Smartphone size={23} /></span><div><h2 id="install-help-title">Установить «Ночь»</h2><p>Как обычное приложение на вашем устройстве</p></div></div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Закрыть"><X size={21} /></button>
        </div>
        <div className="modal-body">
          <div className="install-steps">
            {isIos ? (
              <>
                <div><span>1</span><Compass size={22} /><p>Откройте сайт в <strong>Safari</strong></p></div>
                <div><span>2</span><Share size={22} /><p>Нажмите <strong>«Поделиться»</strong></p></div>
                <div><span>3</span><Plus size={22} /><p>Выберите <strong>«На экран “Домой”»</strong></p></div>
              </>
            ) : (
              <>
                <div><span>1</span><Menu size={22} /><p>Откройте <strong>меню браузера</strong></p></div>
                <div><span>2</span><Download size={22} /><p>Нажмите <strong>«Установить приложение»</strong> или «Добавить на главный экран»</p></div>
                <div><span>3</span><Check size={22} /><p>Подтвердите установку</p></div>
              </>
            )}
          </div>
          <div className="install-offline-note"><Download size={19} /><p>После установки дневник будет запускаться с главного экрана и сможет работать без интернета.</p></div>
        </div>
        <div className="modal-footer install-help-footer"><button className="primary-button" type="button" onClick={onClose}>Понятно</button></div>
      </div>
    </div>
  );
}
