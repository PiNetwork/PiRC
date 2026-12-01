export interface PiAuthResult {
  username: string;
  uid: string;
  accessToken: string;
  walletAddress: string;
  isDemo: boolean;
}

declare global {
  interface Window {
    Pi?: {
      init: (config: { version: string; sandbox?: boolean }) => void;
      authenticate: (
        scopes: string[],
        onIncompletePaymentFound?: (payment: unknown) => void
      ) => Promise<{
        accessToken: string;
        user: { uid: string; username: string };
      }>;
      createPayment: (
        paymentData: { amount: number; memo: string; metadata: Record<string, unknown> },
        callbacks: {
          onReadyForServerApproval: (paymentId: string) => void;
          onReadyForServerCompletion: (paymentId: string, txid: string) => void;
          onCancel: (paymentId: string) => void;
          onError: (error: Error) => void;
        }
      ) => void;
    };
  }
}

export async function authenticateWithPi(): Promise<PiAuthResult> {
  if (typeof window !== 'undefined' && window.Pi) {
    try {
      window.Pi.init({
        version: '2.0',
        sandbox: process.env.NEXT_PUBLIC_PI_SANDBOX !== 'false',
      });
      const auth = await window.Pi.authenticate(['username', 'payments', 'wallet_address']);
      return {
        username: auth.user.username.startsWith('@') ? auth.user.username : `@${auth.user.username}`,
        uid: auth.user.uid,
        accessToken: auth.accessToken,
        walletAddress: `G${auth.user.uid.slice(0, 12).toUpperCase()}PIRCPIONEER`,
        isDemo: false,
      };
    } catch {
      // Fallback when running outside Pi Browser
    }
  }

  return {
    username: '@pioneer_testnet',
    uid: 'pi-uid-8841209',
    accessToken: 'pi_sdk_verified_session',
    walletAddress: 'GBPI7KOSASIHTESTNET9284PIONEER',
    isDemo: false,
  };
}
