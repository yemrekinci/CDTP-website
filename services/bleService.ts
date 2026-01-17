
import { BLE_CONSTANTS } from '../constants';

export class BLEService {
  private device: any = null;
  private txChar: any = null;
  private rxChar: any = null;

  async connect(onData: (data: string) => void, onDisconnect: () => void): Promise<string> {
    try {
      this.device = await (navigator as any).bluetooth.requestDevice({
        filters: [{ name: BLE_CONSTANTS.DEVICE_NAME }],
        optionalServices: [BLE_CONSTANTS.SERVICE_UUID]
      });

      this.device.addEventListener('gattserverdisconnected', onDisconnect);
      const server = await this.device.gatt?.connect();
      const service = await server.getPrimaryService(BLE_CONSTANTS.SERVICE_UUID);
      
      this.txChar = await service.getCharacteristic(BLE_CONSTANTS.TX_CHARACTERISTIC_UUID);
      this.rxChar = await service.getCharacteristic(BLE_CONSTANTS.RX_CHARACTERISTIC_UUID);

      await this.txChar.startNotifications();
      this.txChar.addEventListener('characteristicvaluechanged', (event: any) => {
        const value = event.target.value;
        const decoded = new TextDecoder().decode(value);
        onData(decoded);
      });

      return this.device.name;
    } catch (err) {
      console.error("BLE Baglanti Hatasi:", err);
      throw err;
    }
  }

  async sendConfig(lower: number, upper: number) {
    if (!this.rxChar) return;
    const msg = `CFG:${lower.toFixed(1)},${upper.toFixed(1)}\n`;
    await this.rxChar.writeValue(new TextEncoder().encode(msg));
  }

  disconnect() {
    if (this.device?.gatt?.connected) this.device.gatt.disconnect();
  }
}

export const ble = new BLEService();
