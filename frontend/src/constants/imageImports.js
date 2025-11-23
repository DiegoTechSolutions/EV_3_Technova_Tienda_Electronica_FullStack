import macbookPro from '../assets/img/macbook-pro-m2.png';
import iPhone from '../assets/img/iphone15promax.png';
import samsung from '../assets/img/SAMSUNG-S24-ULTRA.png';
import iPad from '../assets/img/ipad-air.png';
import appleWatch from '../assets/img/apple-watch.png';
import samsungTablet from '../assets/img/samsung-tablet.png';
import airpods from '../assets/img/Apple_A.png';
import sonyHeadphones from '../assets/img/sony-headphones.png';
import playstation from '../assets/img/playstation-5.png';
import xbox from '../assets/img/xbox-series-x.png';
import dellXps from '../assets/img/dell-xps.png';
import googleWatch from '../assets/img/google-watch.png';

export const productImages = {
  laptops: {
    macbook: macbookPro,
    dell: dellXps,
  },
  smartphones: {
    iphone: iPhone,
    samsung: samsung,
  },
  tablets: {
    ipad: iPad,
    samsungTab: samsungTablet,
  },
  audio: {
    airpods: airpods,
    sony: sonyHeadphones,
  },
  gaming: {
    playstation: playstation,
    xbox: xbox,
  },
  wearables: {
    appleWatch: appleWatch,
    googleWatch: googleWatch,
  },
};

export default productImages;
