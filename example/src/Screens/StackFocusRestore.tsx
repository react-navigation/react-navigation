import { Button, Text } from '@react-navigation/elements';
import {
  type StaticScreenProps,
  useNavigation,
  useTheme,
} from '@react-navigation/native';
import {
  createStackNavigator,
  createStackScreen,
  usePreventFocusRestore,
} from '@react-navigation/stack';
import * as React from 'react';
import { ScrollView, StyleSheet, TextInput } from 'react-native';

const COUNTRIES = ['France', 'Japan', 'Brazil'];

type NextStep = 'city' | 'none';

type AddressParams =
  | { country: string; next: NextStep; selectedAt: number }
  | undefined;

const AddressScreen = ({ route }: StaticScreenProps<AddressParams>) => {
  const navigation = useNavigation('Address');
  const { colors } = useTheme();
  const preventFocusRestore = usePreventFocusRestore();

  const cityRef = React.useRef<React.ComponentRef<typeof TextInput>>(null);

  const { country, next, selectedAt } = route.params ?? {};

  React.useEffect(() => {
    if (selectedAt == null) {
      return;
    }

    preventFocusRestore();

    if (next === 'city') {
      cityRef.current?.focus();
    }
  }, [next, preventFocusRestore, selectedAt]);

  const inputStyle = [
    styles.input,
    { backgroundColor: colors.card, color: colors.text },
  ];

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}
    >
      <TextInput style={inputStyle} placeholder="Street" />
      <Text>Country: {country ?? 'not selected'}</Text>
      <Button
        variant="tinted"
        onPress={() => navigation.push('CountryPicker', { next: 'city' })}
      >
        Choose country, then focus City
      </Button>
      <Button
        variant="tinted"
        onPress={() => navigation.push('CountryPicker', { next: 'none' })}
      >
        Choose country, then hide keyboard
      </Button>
      <TextInput ref={cityRef} style={inputStyle} placeholder="City" />
    </ScrollView>
  );
};

const CountryPickerScreen = ({
  route,
}: StaticScreenProps<{ next: NextStep }>) => {
  const navigation = useNavigation('CountryPicker');

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {COUNTRIES.map((country) => (
        <Button
          key={country}
          variant="filled"
          onPress={() =>
            navigation.popTo(
              'Address',
              { country, next: route.params.next, selectedAt: Date.now() },
              { merge: true }
            )
          }
        >
          {country}
        </Button>
      ))}
    </ScrollView>
  );
};

const StackFocusRestoreNavigator = createStackNavigator({
  screens: {
    Address: createStackScreen({
      screen: AddressScreen,
    }),
    CountryPicker: createStackScreen({
      screen: CountryPickerScreen,
      options: { title: 'Country' },
    }),
  },
});

export const StackFocusRestore = {
  screen: StackFocusRestoreNavigator,
  title: 'Stack - Focus Restore',
};

const styles = StyleSheet.create({
  content: {
    gap: 12,
    padding: 12,
  },
  input: {
    padding: 12,
    borderRadius: 3,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(0, 0, 0, 0.08)',
  },
});
