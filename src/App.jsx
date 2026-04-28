import { useCallback, useEffect, useRef, useState } from 'react';
import {
  isFreighterInstalled,
  getPublicKey,
  getFlowerState,
  plantFlower,
  waterFlower,
  resetFlower,
} from './stellar.js';
import { FLOWER_VISUALS } from './constants.js';

import StarfieldBackground from './components/StarfieldBackground.jsx';
import Toast from './components/Toast.jsx';
import ConnectScreen from './components/ConnectScreen.jsx';
import WalletBar from './components/WalletBar.jsx';
import EmptyGarden from './components/EmptyGarden.jsx';
import FlowerOrb from './components/FlowerOrb.jsx';
import PhaseProgress from './components/PhaseProgress.jsx';
import ActionButtons from './components/ActionButtons.jsx';
import OnChainPanel from './components/OnChainPanel.jsx';
import BloomCelebration from './components/BloomCelebration.jsx';
import WaterDrop from './components/WaterDrop.jsx';

export default function App() {
  const [connected, setConnected] = useState(false);
  const [publicKey, setPublicKey] = useState('');
  const [flower, setFlower] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'info' });
  const [freighterReady, setFreighterReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const [pulse, setPulse] = useState(false);
  const [showDrop, setShowDrop] = useState(false);

  const toastTimerRef = useRef(null);

  useEffect(() => {
    const check = async () => {
      await new Promise(r => setTimeout(r, 500));
      setFreighterReady(await isFreighterInstalled());
      setChecking(false);
    };
    check();
  }, []);

  useEffect(() => () => clearTimeout(toastTimerRef.current), []);

  const showMessage = useCallback((message, type = 'info') => {
    setToast({ message, type });
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(t => ({ ...t, message: '' })), 4000);
  }, []);

  const triggerPulse = () => {
    setPulse(true);
    setTimeout(() => setPulse(false), 800);
  };

  const connectWallet = async () => {
    setLoading(true);
    try {
      const key = await getPublicKey();
      setPublicKey(key);
      setConnected(true);
      setFlower(await getFlowerState(key));
      showMessage('Wallet connected!', 'success');
    } catch (err) {
      showMessage(err.message, 'error');
    }
    setLoading(false);
  };

  const handlePlant = async () => {
    setLoading(true);
    try {
      await plantFlower(publicKey);
      triggerPulse();
      setFlower(await getFlowerState(publicKey));
      showMessage('🌰 Seed planted on Stellar blockchain!', 'success');
    } catch (err) {
      showMessage(err.message, 'error');
    }
    setLoading(false);
  };

  const handleWater = async () => {
    setLoading(true);
    try {
      setShowDrop(true);
      setTimeout(() => setShowDrop(false), 900);

      const prevPhase = flower?.phase;
      const { newPhase, newWaters } = await waterFlower(publicKey);
      triggerPulse();
      const state = await getFlowerState(publicKey);
      setFlower(state);

      if (newPhase === 'bloom' && prevPhase !== 'bloom') {
        showMessage('🌸 Your flower has fully bloomed!', 'success');
      } else if (newPhase !== prevPhase) {
        showMessage(`✨ Your flower evolved to ${FLOWER_VISUALS[newPhase].label}!`, 'success');
      } else {
        showMessage(`💧 Watered! (${newWaters} total)`, 'info');
      }
    } catch (err) {
      showMessage(err.message, 'error');
    }
    setLoading(false);
  };

  const handleReset = async () => {
    if (!confirm('Remove your flower? This clears the on-chain data.')) return;
    setLoading(true);
    try {
      await resetFlower(publicKey);
      setFlower(null);
      showMessage('Garden cleared. Plant a new flower!', 'info');
    } catch (err) {
      showMessage(err.message, 'error');
    }
    setLoading(false);
  };

  return (
    <>
      <StarfieldBackground />

      <div className="sg-shell">
        <header className="sg-header">
          <h1 className="sg-title">🌸 Stellar Garden</h1>
          <p className="sg-subtitle">grow flowers among the stars</p>
        </header>

        <main className="sg-main">
          <Toast message={toast.message} type={toast.type} />

          {!connected && (
            <ConnectScreen
              checking={checking}
              freighterReady={freighterReady}
              loading={loading}
              onConnect={connectWallet}
            />
          )}

          {connected && (
            <>
              <WalletBar publicKey={publicKey} />

              {!flower && (
                <EmptyGarden loading={loading} onPlant={handlePlant} />
              )}

              {flower && (
                <div className="sg-orb-wrap">
                  <FlowerOrb phase={flower.phase} pulse={pulse} />
                  <PhaseProgress phase={flower.phase} waters={flower.waters} />

                  <ActionButtons
                    phase={flower.phase}
                    loading={loading}
                    onWater={handleWater}
                    onReset={handleReset}
                  />

                  {flower.phase === 'bloom' && <BloomCelebration />}

                  <OnChainPanel flower={flower} />
                </div>
              )}
            </>
          )}
        </main>

        <footer className="sg-footer">
          Built on Stellar Mainnet
          <span className="sg-footer-dot" />
          Stellar Garden © 2026
        </footer>
      </div>

      <WaterDrop show={showDrop} />
    </>
  );
}
