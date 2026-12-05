# Windows Hesap Makinesi (React + Electron — Windows 7 Uyumlu)

Windows 7 işletim sistemi ve **Node.js v12.22.3** ortamında sorunsuz çalışacak şekilde hazırlanmış, sade ve modern tasarımlı masaüstü hesap makinesi uygulamasıdır.

## Özellikler

- **Temel Dört İşlem:** Toplama (`+`), çıkarma (`−`), çarpma (`×`) ve bölme (`÷`).
- **Sayısal Tuş Takımı ve İşlemler:** `0–9`, ondalık (`.`), işaret değiştirme (`±`), geri sil (`⌫`), giriş temizle (`CE`), tümünü temizle (`C`) ve eşittir (`=`).
- **Tam Klavye Desteği:** NumPad dahil `0–9`, `+`, `-`, `*`, `/`, `Enter` (`=`), `Backspace`, `Delete` (`CE`) ve `Esc` (`C`).
- **Açık / Koyu Tema:** Başlık çubuğundaki tema düğmesiyle tek tıkla açık ve koyu görünüm arasında geçiş.
- **Sıfıra Bölme ve Hassasiyet Koruması:** Kayan nokta hatalarını (`0.1 + 0.2`) temizler, sıfıra bölme durumunda kullanıcıyı uyarır.

---

## Teknik Uyumluluk (Windows 7 & Node.js v12.22.3)

Windows 7 üzerinde sorunsuz kurulum ve `.exe` derlemesi için masaüstü projesi `desktop/` klasörü içinde aşağıdaki uyumlu sürümlerle yapılandırılmıştır:

- **Electron:** `22.3.27` *(Windows 7'yi destekleyen son resmi Electron sürümü)*
- **electron-builder:** `23.6.0` *(Node.js 12 ile tam uyumlu NSIS `.exe` kurulum derleyicisi)*
- **React / ReactDOM:** `17.0.2`
- **Vite:** `2.9.16` ve `@vitejs/plugin-react` `1.3.2` *(Node.js 12 ve Windows 7 uyumlu esbuild sürümü içerir)*

> **Not:** Kök dizindeki dosyalar yalnızca tarayıcı önizlemesi içindir. Windows 7 bilgisayarınızda kurulum ve `.exe` üretimi için **`desktop`** klasörünü kullanın.

---

## Kurulum ve Çalıştırma (Windows 7)

Windows 7 bilgisayarınızda Komut İstemi'ni (`cmd`) açın ve proje içindeki `desktop` klasörüne girin:

```cmd
cd desktop
```

### 1. Bağımlılıkları Yükleyin

```cmd
npm install
```

### 2. Geliştirme Modunda Çalıştırın

React arayüzünü ve Electron masaüstü penceresini birlikte başlatır:

```cmd
npm run dev
```

---

## Windows `.exe` Kurulum Dosyası Oluşturma

`desktop` klasörü içindeyken aşağıdaki komutlardan birini çalıştırın:

### Standart Kurulum Dosyası (`.exe` Installer)

```cmd
npm run build:exe
```

Bu komut tamamlandığında kurulum dosyası **`desktop/dist-electron/`** klasöründe oluşturulur:
- `Hesap-Makinesi-Kurulum-1.0.0-x64.exe` *(64-bit Windows 7 için)* veya
- `Hesap-Makinesi-Kurulum-1.0.0-ia32.exe` *(32-bit Windows 7 için)*

Hedef mimariyi özellikle seçmek isterseniz:

```cmd
npm run build:exe:64
```
veya 32-bit Windows 7 için:

```cmd
npm run build:exe:32
```

### Kurulumsuz Tek Dosya (Portable `.exe`)

Kurulum sihirbazı olmadan doğrudan çalıştırılabilen tek `.exe` dosyası için:

```cmd
npm run build:portable
```

Çıktı yine `desktop/dist-electron/` klasöründe `Hesap-Makinesi-Portable-1.0.0-*.exe` olarak oluşturulur.

---

## Windows 7 Sorun Giderme İpuçları

1. **Windows 7 Service Pack 1:** Electron 22'nin sorunsuz çalışması için sisteminizde **Windows 7 SP1** kurulu olmalıdır.
2. **Siyah/Boş Ekran Önlemi:** `desktop/electron/main.js` dosyasında eski ekran kartı sürücüleriyle uyumluluk için `app.disableHardwareAcceleration()` etkinleştirilmiştir.
3. **npm İndirme Hatası:** `electron` indirilirken ağ hatası alırsanız `npm cache clean --force` komutundan sonra `npm install` komutunu yeniden deneyin.
