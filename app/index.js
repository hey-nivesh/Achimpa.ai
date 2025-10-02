import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import HomeScreen from './screens/HomeScreen'

const Index = () => {
  return (
    <View style={styles.container}>
      <HomeScreen/>
    </View>
  )
}

export default Index

const styles = StyleSheet.create({
  container: {
    flex: 1,
  }
})

