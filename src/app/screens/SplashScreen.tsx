import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useNavigation } from '@react-navigation/native';
import ImgPath from '../../utlis/ImgPath';
import { scaleHeight, scaleWidth } from '../../utlis/responsive';
import * as Animatable from 'react-native-animatable'; 
import FastImage from 'react-native-fast-image'; 
import Color from '../../utlis/Color';


type RootStackParamList = {
  Splash: undefined;
  Launches: undefined;
};

type SplashScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  'Splash'
>;

const SplashScreen: React.FC = () => {
  const navigation = useNavigation<SplashScreenNavigationProp>();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('Launches');
    }, 5000);
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.container}>

      <Animatable.View animation="zoomIn" duration={1200}>
        <FastImage
          source={ImgPath.Sample_2}
          style={styles.imgstyle}
          resizeMode={FastImage.resizeMode.contain}
        />
      </Animatable.View>

     
      <Animatable.Text
        animation="fadeInUp"
        delay={800}
        duration={1200}
        style={styles.title}
      >
        SPACE X
      </Animatable.Text>
    </View>
  );
};

export default SplashScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Color.background,
  },
  imgstyle: {
    width: scaleWidth(120),
    height: scaleHeight(120),
  },
  title: {
    color: Color.text,
    marginTop: scaleHeight(20),
    fontSize: scaleWidth(24),
    fontWeight: '700',
    letterSpacing: 1.2,
  },
});
