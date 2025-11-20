// screens/Komento.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Image,
  ScrollView,
} from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';

export default function Komento({ route = {}, navigation }) {
  const currentUser = route?.params?.currentUser || null;
  const db = useSQLiteContext();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [userProfiles, setUserProfiles] = useState({});

  const loadComments = async () => {
    try {
      const results = await db.getAllAsync(
        'SELECT * FROM comments ORDER BY timestamp ASC',
        []
      );
      setComments(results);

      // Load profile pictures for all users who commented
      const userIds = [...new Set(results.map(c => c.user_id))];
      const profiles = {};
      for (const userId of userIds) {
        const user = await db.getFirstAsync(
          'SELECT id, username, profile_picture FROM users WHERE id = ?',
          [userId]
        );
        if (user) {
          profiles[userId] = user;
        }
      }
      setUserProfiles(profiles);
    } catch (err) {
      console.log('Error loading comments:', err);
    }
  };

  useEffect(() => {
    loadComments();
    
    // Auto-refresh comments every 3 seconds
    const interval = setInterval(() => {
      loadComments();
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // ADD COMMENT - EVERYONE CAN COMMENT
  const addComment = async () => {
    if (!text.trim() || !currentUser) return;
    try {
      await db.runAsync(
        'INSERT INTO comments (user_id, username, comment) VALUES (?, ?, ?)',
        [currentUser.id, currentUser.username, text]
      );
      setText('');
      loadComments();
    } catch (err) {
      console.log('Error adding comment:', err);
    }
  };

  const renderProfilePicture = (userId) => {
    const user = userProfiles[userId];
    if (user?.profile_picture) {
      return (
        <Image
          source={{ uri: user.profile_picture }}
          style={styles.commentProfilePic}
        />
      );
    }
    return (
      <View style={styles.commentPlaceholderPic}>
        <Text style={styles.placeholderText}>
          {user?.username?.charAt(0).toUpperCase() || '?'}
        </Text>
      </View>
    );
  };

  const renderCurrentUserPic = () => {
    if (currentUser?.profile_picture) {
      return (
        <Image
          source={{ uri: currentUser.profile_picture }}
          style={styles.inputProfilePic}
        />
      );
    }
    return (
      <View style={styles.inputPlaceholderPic}>
        <Text style={styles.placeholderText}>
          {currentUser?.username?.charAt(0).toUpperCase() || '?'}
        </Text>
      </View>
    );
  };

  if (!currentUser) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000000' }}>
        <Text style={{ color: '#FFD700', marginBottom: 20 }}>
          Session expired. Please login again.
        </Text>
        <TouchableOpacity
          style={{ backgroundColor: '#FFD700', padding: 15, borderRadius: 10 }}
          onPress={() => navigation.replace('Login')}
        >
          <Text style={{ color: '#000000', fontWeight: 'bold' }}>Go to Login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#000000' }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Messenger</Text>
          <TouchableOpacity onPress={() => navigation.navigate('ChatScreen', { currentUser })}>
            <Text style={styles.commentText}>Comment</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.scrollView} keyboardShouldPersistTaps="handled">
        {/* Main Post - Profile Picture Update */}
        <View style={styles.postContainer}>
          <View style={styles.postHeader}>
            {currentUser?.profile_picture ? (
              <Image
                source={{ uri: currentUser.profile_picture }}
                style={styles.postProfilePic}
              />
            ) : (
              <View style={[styles.postProfilePic, styles.placeholderPostPic]}>
                <Text style={styles.placeholderText}>
                  {currentUser?.username?.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <View style={styles.postHeaderText}>
              <Text style={styles.postUsername}>{currentUser.username}</Text>
              <View style={styles.postMeta}>
                <Text style={styles.postDate}>
                  updated her profile picture.
                </Text>
                <Text style={styles.postDate}>Jul 1 · 🌍</Text>
              </View>
            </View>
          </View>

          {/* Main Photo */}
          {currentUser?.profile_picture ? (
            <Image
              source={{ uri: currentUser.profile_picture }}
              style={styles.mainPhoto}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.mainPhoto, styles.placeholderMainPhoto]}>
              <Text style={styles.placeholderMainText}>
                {currentUser?.username?.charAt(0).toUpperCase()}
              </Text>
              <Text style={styles.uploadPrompt}>Upload a profile picture first</Text>
            </View>
          )}

          {/* Comments Section - EVERYONE CAN COMMENT */}
          <View style={styles.commentsSection}>
            {comments.length === 0 ? (
              <Text style={styles.noCommentsText}>
                No comments yet. Be the first!
              </Text>
            ) : (
              comments.map((item) => (
                <View key={item.id} style={styles.commentItem}>
                  {renderProfilePicture(item.user_id)}
                  <View style={styles.commentBubble}>
                    <Text style={styles.commentUsername}>{item.username}</Text>
                    <Text style={styles.commentTextContent}>{item.comment}</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>

      {/* Comment Input - LIFTED UP */}
      <View style={styles.inputContainer}>
        {renderCurrentUserPic()}
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            placeholder="Write a comment..."
            placeholderTextColor="#FFD700"
            value={text}
            onChangeText={setText}
            multiline
            maxLength={500}
          />
          <TouchableOpacity>
            <Text style={styles.iconButton}>😊</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity 
          style={styles.postButton} 
          onPress={addComment}
          disabled={!text.trim()}
        >
          <Text style={[styles.postButtonText, !text.trim() && styles.postButtonDisabled]}>
            Post
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#000000',
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 12,
  },
  backText: {
    fontSize: 24,
    color: '#FFD700',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  commentText: {
    fontSize: 16,
    color: '#FFD700',
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  postContainer: {
    backgroundColor: '#000000',
    marginBottom: 8,
  },
  postHeader: {
    flexDirection: 'row',
    padding: 12,
    alignItems: 'center',
  },
  postProfilePic: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  placeholderPostPic: {
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
  },
  postHeaderText: {
    flex: 1,
  },
  postUsername: {
    fontSize: 15,
    fontWeight: '600',
    color: '#050505',
  },
  postMeta: {
    flexDirection: 'column',
    marginTop: 2,
  },
  postDate: {
    fontSize: 13,
    color: '#FFD700',
  },
  mainPhoto: {
    width: '100%',
    height: 500,
    backgroundColor: '#000000',
  },
  placeholderMainPhoto: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFD700',
  },
  placeholderMainText: {
    fontSize: 120,
    color: '#000000',
    fontWeight: 'bold',
  },
  uploadPrompt: {
    fontSize: 16,
    color: '#000000',
    marginTop: 20,
    fontStyle: 'italic',
  },
  commentsSection: {
    padding: 12,
    paddingBottom: 120, // Space for input
  },
  noCommentsText: {
    textAlign: 'center',
    color: '#FFD700',
    fontSize: 15,
    fontStyle: 'italic',
    paddingVertical: 20,
  },
  commentItem: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  commentProfilePic: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
  },
  commentPlaceholderPic: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  commentBubble: {
    backgroundColor: '#000000',
    borderRadius: 18,
    padding: 8,
    paddingHorizontal: 12,
    maxWidth: '80%',
  },
  commentUsername: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFD700',
    marginBottom: 2,
  },
  commentTextContent: {
    fontSize: 15,
    color: '#FFD700',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#000000',
    borderTopWidth: 1,
    borderTopColor: '#333333',
    paddingHorizontal: 12,
    paddingVertical: 12,
    paddingBottom: Platform.OS === 'android' ? 80 : 40, // LIFTED UP!
  },
  inputProfilePic: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
  },
  inputPlaceholderPic: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  placeholderText: {
    fontSize: 14,
    color: '#000000',
    fontWeight: 'bold',
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#000000',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: '#FFD700',
    maxHeight: 100,
  },
  iconButton: {
    fontSize: 20,
    marginLeft: 8,
  },
  postButton: {
    marginLeft: 8,
  },
  postButtonText: {
    color: '#FFD700',
    fontSize: 15,
    fontWeight: '600',
  },
  postButtonDisabled: {
    color: '#333333',
  },
});