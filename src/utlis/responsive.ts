// scaleUtil.ts
import {
  scale,
  verticalScale,
  moderateScale,
  moderateVerticalScale,
} from 'react-native-size-matters';


const scaleWidth = (size: number, factor: number = 0.5) =>
  moderateScale(size, factor);

const scaleHeight = (size: number, factor: number = 0.5) =>
  moderateVerticalScale(size, factor);


export {
  scale,                 
  verticalScale,        
  moderateScale,        
  moderateVerticalScale, 
  scaleWidth,           
  scaleHeight,          
};
