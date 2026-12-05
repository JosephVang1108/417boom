import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { DISCLOSURE_TEXT } from '../lib/disclosure';
import { PrayerEntry } from '../lib/journal';
import * as profile from '../lib/profile';

interface Props {
  visible: boolean;
  userName: string;
  voiceId: string;
  hasAiKey: boolean;
  hasVoiceKey: boolean;
  backendMode: boolean;
  verseEnabled: boolean;
  eveningEnabled: boolean;
  journal: PrayerEntry[];
  onToggleVerse: (enabled: boolean) => void;
  onToggleEvening: (enabled: boolean) => void;
  onSaveName: (name: string) => void;
  onSaveVoiceId: (id: string) => void;
  onSaveAiKey: (key: string) => void;
  onClearAiKey: () => void;
  onSaveVoiceKey: (key: string) => void;
  onClearVoiceKey: () => void;
  onReplayWelcome: () => void;
  onClose: () => void;
}

export default function SettingsModal({
  visible,
  userName,
  voiceId,
  hasAiKey,
  hasVoiceKey,
  backendMode,
  verseEnabled,
  eveningEnabled,
  journal,
  onToggleVerse,
  onToggleEvening,
  onSaveName,
  onSaveVoiceId,
  onSaveAiKey,
  onClearAiKey,
  onSaveVoiceKey,
  onClearVoiceKey,
  onReplayWelcome,
  onClose,
}: Props) {
  const [aiDraft, setAiDraft] = useState('');
  const [voiceDraft, setVoiceDraft] = useState('');
  const [nameDraft, setNameDraft] = useState(userName);
  const [voiceIdDraft, setVoiceIdDraft] = useState(voiceId);
  const [mode, setModeState] = useState<profile.ListenerMode>('adult');

  useEffect(() => {
    if (visible) {
      setNameDraft(userName);
      setVoiceIdDraft(voiceId);
      setModeState(profile.getMode());
    }
  }, [visible, userName, voiceId]);

  const pickMode = (m: profile.ListenerMode) => {
    setModeState(m);
    profile.setMode(m); // takes effect on his very next reply
  };

  const save = () => {
    if (nameDraft.trim() !== userName) {
      onSaveName(nameDraft.trim());
    }
    if (voiceIdDraft.trim() !== voiceId) {
      onSaveVoiceId(voiceIdDraft.trim());
    }
    if (aiDraft.trim()) {
      onSaveAiKey(aiDraft.trim());
      setAiDraft('');
    }
    if (voiceDraft.trim()) {
      onSaveVoiceKey(voiceDraft.trim());
      setVoiceDraft('');
    }
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <ScrollView>
            <Text style={styles.title}>Settings</Text>

            <Text style={styles.section}>Who's listening?</Text>
            <Text style={styles.body}>
              In Kids mode he speaks simply and gently — stories, sermons,
              and answers all made safe and cozy for little ears.
            </Text>
            <View style={styles.modeRow}>
              <Pressable
                style={[styles.modeChip, mode === 'adult' && styles.modeChipOn]}
                onPress={() => pickMode('adult')}
              >
                <Text
                  style={[
                    styles.modeChipText,
                    mode === 'adult' && styles.modeChipTextOn,
                  ]}
                >
                  Adult
                </Text>
              </Pressable>
              <Pressable
                style={[styles.modeChip, mode === 'kids' && styles.modeChipOn]}
                onPress={() => pickMode('kids')}
              >
                <Text
                  style={[
                    styles.modeChipText,
                    mode === 'kids' && styles.modeChipTextOn,
                  ]}
                >
                  Kids
                </Text>
              </Pressable>
            </View>

            <Text style={styles.section}>Your name</Text>
            <Text style={styles.body}>
              So he can speak to you, and pray for you, by name.
            </Text>
            <TextInput
              style={styles.input}
              value={nameDraft}
              onChangeText={setNameDraft}
              placeholder="Your first name…"
              placeholderTextColor="#6E6E66"
              autoCapitalize="words"
              autoCorrect={false}
            />

            {backendMode && (
              <>
                <Text style={styles.section}>Jireh service</Text>
                <Text style={styles.status}>
                  ✓ Connected — conversations and voice are ready
                </Text>
              </>
            )}

            {!backendMode && (
              <>
            <Text style={styles.section}>AI Conversations — Claude</Text>
            <Text style={styles.body}>
              With an Anthropic API key, responses truly understand what you
              share. Without one, the built-in verse library answers.
            </Text>
            <Text style={styles.status}>
              {hasAiKey ? '✓ AI is active' : 'Not set — offline verses'}
            </Text>
            <TextInput
              style={styles.input}
              value={aiDraft}
              onChangeText={setAiDraft}
              placeholder="sk-ant-…"
              placeholderTextColor="#6E6E66"
              autoCapitalize="none"
              autoCorrect={false}
              secureTextEntry
            />
            {hasAiKey && (
              <Pressable onPress={onClearAiKey}>
                <Text style={styles.removeLink}>Remove Claude key</Text>
              </Pressable>
            )}

            <Text style={styles.section}>Voice — ElevenLabs</Text>
            <Text style={styles.body}>
              With an ElevenLabs API key, he speaks in a warm, natural,
              soothing voice. Without one, the phone's built-in voice is used.
            </Text>
            <Text style={styles.status}>
              {hasVoiceKey ? '✓ Natural voice active' : 'Not set — device voice'}
            </Text>
            <TextInput
              style={styles.input}
              value={voiceDraft}
              onChangeText={setVoiceDraft}
              placeholder="ElevenLabs API key…"
              placeholderTextColor="#6E6E66"
              autoCapitalize="none"
              autoCorrect={false}
              secureTextEntry
            />
            {hasVoiceKey && (
              <Pressable onPress={onClearVoiceKey}>
                <Text style={styles.removeLink}>Remove voice key</Text>
              </Pressable>
            )}
              </>
            )}

            {/* Custom voice IDs are a developer-mode feature only: in
                backend mode a pasted ID would be spoken with the app's own
                ElevenLabs account, letting any user put any voice on His
                face at the app's expense. */}
            {!backendMode && (
              <>
                <Text style={styles.section}>Custom voice (optional)</Text>
                <Text style={styles.body}>
                  Paste the Voice ID of a voice from your ElevenLabs account —
                  for example one you created with Voice Design — and he will
                  speak with it.
                </Text>
                <TextInput
                  style={styles.input}
                  value={voiceIdDraft}
                  onChangeText={setVoiceIdDraft}
                  placeholder="Voice ID…"
                  placeholderTextColor="#6E6E66"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </>
            )}

            <Text style={styles.section}>Daily notifications</Text>
            <View style={styles.toggleRow}>
              <Text style={styles.body}>A morning verse at 8:00 AM</Text>
              <Switch
                value={verseEnabled}
                onValueChange={onToggleVerse}
                trackColor={{ true: '#B9964E' }}
              />
            </View>
            <View style={styles.toggleRow}>
              <Text style={styles.body}>A goodnight nudge at 7:00 PM</Text>
              <Switch
                value={eveningEnabled}
                onValueChange={onToggleEvening}
                trackColor={{ true: '#B9964E' }}
              />
            </View>

            {journal.length > 0 && (
              <>
                <Text style={styles.section}>Prayer journal</Text>
                {journal.slice(0, 10).map((p) => (
                  <View key={p.id} style={styles.journalEntry}>
                    <Text style={styles.journalDate}>
                      {new Date(p.date).toLocaleDateString()}
                    </Text>
                    <Text style={styles.journalText}>{p.request}</Text>
                  </View>
                ))}
              </>
            )}

            <Text style={styles.section}>About Jireh</Text>
            <Text style={styles.disclosureText}>{DISCLOSURE_TEXT}</Text>

            <Text style={styles.note}>
              Everything here is stored on this device only.
            </Text>
            <Pressable onPress={onReplayWelcome}>
              <Text style={styles.removeLink}>Replay the welcome</Text>
            </Pressable>
            <View style={styles.row}>
              <Pressable style={[styles.button, styles.buttonGhost]} onPress={onClose}>
                <Text style={styles.buttonGhostText}>Close</Text>
              </Pressable>
              <Pressable style={styles.button} onPress={save}>
                <Text style={styles.buttonText}>Save</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#121212',
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    maxHeight: '85%',
    // Tablets: a centered sheet instead of an edge-to-edge stretch.
    // Phones are narrower than the cap, so nothing changes there.
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  title: {
    color: '#F0E6CE',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 6,
  },
  section: {
    color: '#C8A45C',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 14,
    marginBottom: 6,
  },
  body: {
    color: '#C9C9C2',
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 8,
  },
  status: {
    color: '#C8A45C',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#0A0A0A',
    color: '#EDEDE8',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  journalEntry: {
    marginBottom: 10,
  },
  journalDate: {
    color: '#8A8A82',
    fontSize: 11,
    marginBottom: 2,
  },
  journalText: {
    color: '#D8D8D0',
    fontSize: 14,
    lineHeight: 20,
  },
  removeLink: {
    color: '#9A9A92',
    fontSize: 12,
    marginTop: 6,
    textDecorationLine: 'underline',
  },
  modeRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 6,
  },
  modeChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  modeChipOn: {
    backgroundColor: 'rgba(185, 150, 78, 0.9)',
    borderColor: 'rgba(185, 150, 78, 0.9)',
  },
  modeChipText: {
    color: '#C9C9C2',
    fontSize: 15,
  },
  modeChipTextOn: {
    color: '#0A0A0A',
    fontWeight: '700',
  },
  disclosureText: {
    color: "#9A9A90",
    fontSize: 12,
    lineHeight: 19,
    marginBottom: 18,
  },
  note: {
    color: '#7A7A72',
    fontSize: 12,
    marginTop: 14,
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  button: {
    backgroundColor: '#B9964E',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  buttonText: {
    color: '#0A0A0A',
    fontWeight: '700',
    fontSize: 14,
  },
  buttonGhost: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  buttonGhostText: {
    color: '#C9C9C2',
    fontSize: 14,
  },
});
