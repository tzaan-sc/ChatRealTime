<script>
  import {
    activeConversation,
    activeGroup,
    activeChannel,
    currentMessages,
    onlineUsers,
    typingUsers,
    conversations,
    pinnedMessages,
    drafts,
    saveDraftLocallyAndRemote
  } from '../stores/chat';
  import { currentUser } from '../stores/auth';
  import { wsService } from '../services/websocket';
  import { afterUpdate, onMount, onDestroy } from 'svelte';
  import {
    Send,
    Paperclip,
    Mic,
    Trash2,
    Check,
    FileText,
    Download,
    Loader2,
    Reply,
    Edit2,
    X,
    Smile,
    Users,
    Phone,
    Video,
    Pin,
    MessageSquare,
    Share2,
    Clock,
    Bell,
    BellOff,
    Bookmark,
    Hash,
    Megaphone,
    BarChart2,
    Menu
  } from 'lucide-svelte';
  import ImageModal from './ImageModal.svelte';
  import AudioPlayer from './AudioPlayer.svelte';
  import GroupMembersModal from './GroupMembersModal.svelte';
  import ChannelSidebar from './ChannelSidebar.svelte';
  import MarkdownToolbar from './MarkdownToolbar.svelte';
  import MarkdownRenderer from './MarkdownRenderer.svelte';
  import PinnedMessagesBar from './PinnedMessagesBar.svelte';
  import ThreadDrawer from './ThreadDrawer.svelte';
  import ForwardModal from './ForwardModal.svelte';
  import ScheduleModal from './ScheduleModal.svelte';
  import ReminderModal from './ReminderModal.svelte';
  import CreatePollModal from './CreatePollModal.svelte';
  import PollCard from './PollCard.svelte';
  import EventCard from './EventCard.svelte';
  import CozyDashboard from './CozyDashboard.svelte';
  import { startCall } from '../stores/call';
  import { recordMessageActivity, mobileSidebarOpen } from '../stores/theme';

  const QUICK_EMOJIS = ['❤️', '😂', '👍', '😢', '🔥', '🚀'];

  let inputContent = '';
  let messagesContainer;
  let typingTimeout;
  let isTyping = false;
  let fileInput;
  let textareaEl;

  // Trạng thái Upload & Lightbox
  let isUploading = false;
  let uploadProgressText = '';
  let selectedImage = null;

  // Trạng thái Ghi âm Voice Note
  let isRecording = false;
  let recordingTime = 0;
  let recordingTimer = null;
  let mediaRecorder = null;
  let audioChunks = [];
  let audioStream = null;

  // Trạng thái Trả lời (Reply) & Chỉnh sửa (Edit)
  let replyingTo = null; // { message_id, sender_name, content }
  let editingMessage = null; // message object

  // Trạng thái Tính Năng Nâng Cao
  let isSilentSend = false;
  let showScheduleModal = false;
  let showForwardModal = false;
  let messageToForward = null;
  let showReminderModal = false;
  let messageForReminder = null;
  let activeThreadRoot = null;
  let draftDebounceTimer = null;
  let slowModeRemaining = 0;
  let slowModeTimer = null;

  // Trạng thái Modal Thành viên nhóm
  let showGroupMembersModal = false;
  let showCreatePollModal = false;

  $: isGroup = !!$activeGroup;
  $: partnerID = $activeConversation?.other_user?.id;
  $: isPartnerOnline = partnerID ? $onlineUsers.has(partnerID) : false;
  $: isPartnerTyping = partnerID ? $typingUsers.has(partnerID) : false;

  $: amIAdmin =
    $activeGroup?.creator_id === $currentUser?.id ||
    $activeGroup?.members?.some((m) => m.id === $currentUser?.id && m.is_admin);

  $: isAnnouncementChannel = isGroup && $activeChannel?.type === 'announcement';
  $: canSendInCurrentChannel = !isAnnouncementChannel || amIAdmin;

  $: currentTargetId = isGroup
    ? ($activeChannel?.id ? ($activeGroup?.id + '_' + $activeChannel.id) : $activeGroup?.id)
    : $activeConversation?.conversation?.custom_id;

  // Tự động khôi phục bản nháp khi chuyển phòng
  let prevTargetId = null;
  $: if (currentTargetId && currentTargetId !== prevTargetId) {
    prevTargetId = currentTargetId;
    inputContent = $drafts[currentTargetId] || '';
  }

  function onInputText() {
    handleInput();
    clearTimeout(draftDebounceTimer);
    draftDebounceTimer = setTimeout(() => {
      if (currentTargetId && !editingMessage) {
        saveDraftLocallyAndRemote(currentTargetId, inputContent, isGroup ? 'group' : 'direct');
      }
    }, 800);
  }

  function startSlowModeCountdown(seconds) {
    slowModeRemaining = seconds;
    clearInterval(slowModeTimer);
    slowModeTimer = setInterval(() => {
      slowModeRemaining -= 1;
      if (slowModeRemaining <= 0) {
        clearInterval(slowModeTimer);
      }
    }, 1000);
  }

  onDestroy(() => {
    clearInterval(slowModeTimer);
    clearTimeout(draftDebounceTimer);
  });

  // Bắt đầu cuộc gọi thoại hoặc video call
  function initiateCall(type) {
    if (!$activeConversation?.other_user) return;
    startCall(
      {
        id: $activeConversation.other_user.id,
        name: $activeConversation.other_user.display_name || $activeConversation.other_user.username,
        avatar: $activeConversation.other_user.avatar_url
      },
      type
    );
  }

  // Tự động cuộn xuống đáy khi có tin nhắn mới (chỉ cuộn nếu không đang xem tin cũ)
  afterUpdate(() => {
    if (messagesContainer && !editingMessage && !replyingTo) {
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
  });

  // Bắt sự kiện gõ phím để bắn Typing Indicator
  function handleInput() {
    if (isGroup || !$activeConversation || !partnerID || editingMessage) return;

    if (!isTyping) {
      isTyping = true;
      wsService.send('typing:start', { receiver_id: partnerID });
    }

    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => {
      isTyping = false;
      wsService.send('typing:stop', { receiver_id: partnerID });
    }, 2000);
  }

  // Gửi tin nhắn chữ hoặc lưu sửa tin nhắn
  function handleSend() {
    if (!inputContent.trim()) return;
    if (!isGroup && (!$activeConversation || !partnerID)) return;
    if (isGroup && !$activeGroup) return;

    if (slowModeRemaining > 0) {
      alert(`Chế độ chậm đang bật. Vui lòng chờ ${slowModeRemaining} giây.`);
      return;
    }

    // Nếu đang trong chế độ chỉnh sửa tin nhắn
    if (editingMessage) {
      if (isGroup) {
        wsService.send('chat:edit', {
          message_id: editingMessage.id,
          group_id: $activeGroup.id,
          content: inputContent.trim()
        });
      } else {
        wsService.send('chat:edit', {
          message_id: editingMessage.id,
          conversation_id: $activeConversation.conversation.custom_id,
          receiver_id: partnerID,
          content: inputContent.trim()
        });
      }
      cancelEdit();
      return;
    }

    // Dừng typing khi gửi tin (với 1-1)
    if (!isGroup) {
      clearTimeout(typingTimeout);
      if (isTyping) {
        isTyping = false;
        wsService.send('typing:stop', { receiver_id: partnerID });
      }
    }

    if (isGroup) {
      if (!canSendInCurrentChannel) {
        alert('Kênh thông báo chỉ dành cho quản trị viên đăng bài.');
        return;
      }
      const payload = {
        group_id: $activeGroup.id,
        channel_id: $activeChannel?.id || undefined,
        content: inputContent.trim(),
        type: 'text',
        is_silent: isSilentSend
      };

      if (replyingTo) {
        payload.reply_to = {
          message_id: replyingTo.message_id,
          sender_name: replyingTo.sender_name,
          content: replyingTo.content
        };
        replyingTo = null;
      }

      wsService.send('group:send', payload);

      if ($activeGroup?.slow_mode_seconds > 0) {
        const isAdmin = $activeGroup?.admin_ids?.includes($currentUser?.id) || $activeGroup?.creator_id === $currentUser?.id;
        if (!isAdmin) {
          startSlowModeCountdown($activeGroup.slow_mode_seconds);
        }
      }
    } else {
      const payload = {
        receiver_id: partnerID,
        content: inputContent.trim(),
        type: 'text',
        is_silent: isSilentSend
      };

      if (replyingTo) {
        payload.reply_to = {
          message_id: replyingTo.message_id,
          sender_name: replyingTo.sender_name,
          content: replyingTo.content
        };
        replyingTo = null;
      }

      wsService.send('chat:send', payload);
    }

    // Dọn dẹp nháp khi gửi thành công
    if (currentTargetId) {
      saveDraftLocallyAndRemote(currentTargetId, '', isGroup ? 'group' : 'direct');
    }

    recordMessageActivity();
    inputContent = '';
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  // Upload và gửi tin nhắn tệp/ảnh/voice
  async function uploadAndSend(file) {
    if (!file) return;
    if (!isGroup && (!$activeConversation || !partnerID)) return;
    if (isGroup && !$activeGroup) return;

    if (file.size > 25 * 1024 * 1024) {
      alert('Dung lượng tệp vượt quá giới hạn 25MB');
      return;
    }

    isUploading = true;
    uploadProgressText = `Đang tải lên ${file.name || 'tệp'}...`;

    try {
      const formData = new FormData();
      formData.append('file', file);

      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:8080/api/upload', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Lỗi tải tệp lên máy chủ');
      }

      const data = await res.json();

      if (isGroup) {
        if (!canSendInCurrentChannel) {
          alert('Kênh thông báo chỉ dành cho quản trị viên đăng bài.');
          return;
        }
        const payload = {
          group_id: $activeGroup.id,
          channel_id: $activeChannel?.id || undefined,
          content: data.file_url,
          type: data.type,
          file_name: data.file_name,
          file_size: data.file_size
        };

        if (replyingTo) {
          payload.reply_to = {
            message_id: replyingTo.message_id,
            sender_name: replyingTo.sender_name,
            content: replyingTo.content
          };
          replyingTo = null;
        }

        wsService.send('group:send', payload);
      } else {
        const payload = {
          receiver_id: partnerID,
          content: data.file_url,
          type: data.type,
          file_name: data.file_name,
          file_size: data.file_size
        };

        if (replyingTo) {
          payload.reply_to = {
            message_id: replyingTo.message_id,
            sender_name: replyingTo.sender_name,
            content: replyingTo.content
          };
          replyingTo = null;
        }

        wsService.send('chat:send', payload);
      }
    } catch (err) {
      console.error('Lỗi upload:', err);
      alert('Không thể gửi tệp: ' + err.message);
    } finally {
      isUploading = false;
      uploadProgressText = '';
      if (fileInput) fileInput.value = '';
    }
  }

  function handleFileInputChange(e) {
    const files = e.target.files;
    if (files && files.length > 0) {
      uploadAndSend(files[0]);
    }
  }

  // Dán ảnh trực tiếp từ clipboard (Ctrl + V)
  function handlePaste(e) {
    if (!e.clipboardData || !e.clipboardData.items) return;
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        e.preventDefault();
        const file = items[i].getAsFile();
        if (file) {
          uploadAndSend(file);
        }
        return;
      }
    }
  }

  // Ghi âm Voice Note
  async function startRecording() {
    try {
      audioChunks = [];
      audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder = new MediaRecorder(audioStream);

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunks.push(e.data);
        }
      };

      mediaRecorder.start();
      isRecording = true;
      recordingTime = 0;
      recordingTimer = setInterval(() => {
        recordingTime += 1;
      }, 1000);
    } catch (err) {
      console.error('Lỗi mở microphone:', err);
      alert('Không thể kích hoạt microphone. Hãy đảm bảo bạn đã cho phép quyền Micro trên trình duyệt.');
    }
  }

  function cancelRecording() {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
    }
    cleanupRecording();
  }

  function finishRecording() {
    if (!mediaRecorder || mediaRecorder.state === 'inactive') return;

    mediaRecorder.onstop = () => {
      const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
      const voiceFile = new File([audioBlob], `voice_${Date.now()}.webm`, { type: 'audio/webm' });
      cleanupRecording();
      uploadAndSend(voiceFile);
    };

    mediaRecorder.stop();
  }

  function cleanupRecording() {
    if (audioStream) {
      audioStream.getTracks().forEach((t) => t.stop());
      audioStream = null;
    }
    clearInterval(recordingTimer);
    recordingTimer = null;
    isRecording = false;
    recordingTime = 0;
    mediaRecorder = null;
  }

  // Chức năng Trả lời (Reply)
  function startReply(msg) {
    let snippet = msg.content;
    if (msg.type === 'image') snippet = '🖼️ [Hình ảnh]';
    else if (msg.type === 'voice') snippet = '🎙️ [Tin nhắn thoại]';
    else if (msg.type === 'file') snippet = `📎 [Tệp] ${msg.file_name || ''}`;

    let senderName = 'Bạn';
    if (msg.sender_id !== $currentUser?.id) {
      if (isGroup) {
        senderName = msg.sender_name || 'Thành viên';
      } else {
        senderName =
          $activeConversation?.other_user?.display_name ||
          $activeConversation?.other_user?.username ||
          'Đối phương';
      }
    }

    replyingTo = {
      message_id: msg.id,
      sender_name: senderName,
      content: snippet
    };

    // Đóng chế độ edit nếu đang mở
    editingMessage = null;
  }

  function cancelReply() {
    replyingTo = null;
  }

  // Chức năng Chỉnh sửa (Edit)
  function startEdit(msg) {
    if (msg.type !== 'text' || msg.is_deleted) return;
    editingMessage = msg;
    inputContent = msg.content;
    replyingTo = null;
  }

  function cancelEdit() {
    editingMessage = null;
    inputContent = '';
  }

  // Chức năng Thu hồi (Delete / Unsend)
  function deleteMessage(msg) {
    if (!confirm('Bạn có chắc chắn muốn thu hồi tin nhắn này với mọi người?')) return;
    if (isGroup) {
      wsService.send('chat:delete', {
        message_id: msg.id,
        group_id: $activeGroup.id
      });
    } else {
      wsService.send('chat:delete', {
        message_id: msg.id,
        conversation_id: $activeConversation.conversation.custom_id,
        receiver_id: partnerID
      });
    }
  }

  // Chức năng Ghim / Gỡ ghim tin nhắn
  function togglePin(msg) {
    const isPinned = !msg.is_pinned;
    if (isGroup) {
      wsService.send('chat:pin', {
        message_id: msg.id,
        is_pinned: isPinned,
        group_id: $activeGroup.id
      });
    } else {
      wsService.send('chat:pin', {
        message_id: msg.id,
        is_pinned: isPinned,
        conversation_id: $activeConversation.conversation.custom_id,
        receiver_id: partnerID
      });
    }
  }

  function unpinMessage(msgId) {
    if (isGroup) {
      wsService.send('chat:pin', {
        message_id: msgId,
        is_pinned: false,
        group_id: $activeGroup.id
      });
    } else {
      wsService.send('chat:pin', {
        message_id: msgId,
        is_pinned: false,
        conversation_id: $activeConversation.conversation.custom_id,
        receiver_id: partnerID
      });
    }
  }

  // Chức năng Chuyển tiếp (Forward)
  function openForward(msg) {
    messageToForward = msg;
    showForwardModal = true;
  }

  // Chức năng Hẹn giờ nhắc việc (Reminder)
  function openReminder(msg) {
    messageForReminder = msg;
    showReminderModal = true;
  }

  // Chức năng Luồng thảo luận (Thread)
  function openThread(msg) {
    activeThreadRoot = msg;
  }

  // Chức năng Lưu vào Tin nhắn đã lưu (Saved Messages / Cloud Notebook)
  function saveToCloud(msg) {
    wsService.send('chat:send', {
      receiver_id: $currentUser.id,
      content: msg.content,
      type: msg.type || 'text',
      file_name: msg.file_name,
      file_size: msg.file_size,
      forward_from: {
        original_sender_id: msg.sender_id,
        original_sender_name: msg.sender_name || 'Người gửi',
        original_message_id: msg.id,
        is_anonymous: false
      }
    });
    alert('Đã lưu tin nhắn vào Tin nhắn đã lưu (Cloud)!');
  }

  // Thả reaction
  function toggleReaction(msg, emoji) {
    if (!msg || !msg.id) return;
    if (isGroup) {
      if (!$activeGroup) return;
      wsService.send('chat:react', {
        message_id: msg.id,
        group_id: $activeGroup.id,
        emoji: emoji
      });
    } else {
      if (!$activeConversation || !partnerID) return;
      wsService.send('chat:react', {
        message_id: msg.id,
        conversation_id: $activeConversation.conversation.custom_id,
        receiver_id: partnerID,
        emoji: emoji
      });
    }
  }

  // Tính toán nhóm reaction
  function getGroupedReactions(reactions) {
    if (!reactions || reactions.length === 0) return [];
    const counts = {};
    for (const r of reactions) {
      if (!counts[r.emoji]) {
        counts[r.emoji] = { emoji: r.emoji, count: 0, hasMe: false };
      }
      counts[r.emoji].count++;
      if (r.user_id === $currentUser?.id) {
        counts[r.emoji].hasMe = true;
      }
    }
    return Object.values(counts);
  }

  // Cuộn tới tin nhắn gốc khi click vào trích dẫn
  function scrollToMessage(messageId) {
    if (!messageId) return;
    const el = document.getElementById(`msg-${messageId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.add('highlight-target');
      setTimeout(() => el.classList.remove('highlight-target'), 1800);
    }
  }

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

  function formatFileSize(bytes) {
    if (!bytes || bytes === 0) return '';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  // Hàm tự động kiểm tra và đánh dấu đã xem tin nhắn khi đang nhìn vào khung chat
  function checkAndMarkAsRead() {
    if (isGroup || !$activeConversation || !partnerID) return;
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;

    const convID = $activeConversation.conversation?.custom_id;
    if (!convID) return;

    // Gửi event WebSocket cho máy chủ và đối phương
    wsService.send('chat:read', {
      conversation_id: convID,
      partner_id: partnerID
    });

    // Cập nhật trạng thái tin nhắn cục bộ
    currentMessages.update((msgs) =>
      msgs.map((m) => (m.sender_id === partnerID ? { ...m, is_read: true } : m))
    );

    // Xóa ngay unread_count trên danh sách hội thoại
    conversations.update((list) =>
      list.map((c) =>
        c.conversation?.custom_id === convID ? { ...c, unread_count: 0 } : c
      )
    );
  }

  // Tự động kiểm tra và đánh dấu đã xem khi chuyển hội thoại hoặc nhận tin nhắn mới
  $: if (!isGroup && $activeConversation && partnerID && $currentMessages) {
    checkAndMarkAsRead();
  }

  onMount(() => {
    const handleVisChange = () => {
      if (document.visibilityState === 'visible') {
        checkAndMarkAsRead();
      }
    };
    window.addEventListener('focus', checkAndMarkAsRead);
    document.addEventListener('visibilitychange', handleVisChange);

    return () => {
      window.removeEventListener('focus', checkAndMarkAsRead);
      document.removeEventListener('visibilitychange', handleVisChange);
    };
  });
</script>

{#if !$activeConversation && !$activeGroup}
  <CozyDashboard />
{:else}
  <div class="chat-viewport-wrapper">
    <!-- Channel Sidebar khi đang xem Nhóm chat/Không gian cộng đồng -->
    {#if isGroup}
      <ChannelSidebar onOpenMembersModal={() => (showGroupMembersModal = true)} />
    {/if}

    <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
    <main class="chat-area paper-canvas" on:paste={handlePaste}>
    <!-- Header -->
    <div class="chat-header paper-card">
      <button
        type="button"
        class="mobile-nav-trigger cozy-icon-btn"
        on:click={() => mobileSidebarOpen.set(true)}
        title="Mở danh sách hội thoại"
      >
        <Menu size={18} />
      </button>
      {#if isGroup}
        <div class="partner-info">
          <div class="avatar-wrap">
            <div class="chan-badge-icon" class:announcement={$activeChannel?.type === 'announcement'}>
              {#if $activeChannel?.type === 'announcement'}
                <Megaphone size={19} />
              {:else}
                <Hash size={19} />
              {/if}
            </div>
          </div>
          <div>
            <div class="chan-title-row">
              <h3>{$activeChannel ? $activeChannel.name : $activeGroup.name}</h3>
              {#if $activeChannel?.type === 'announcement'}
                <span class="announcement-pill">📢 Kênh Thông Báo</span>
              {/if}
            </div>
            <span class="status-sub">
              <span class="chan-desc-text">
                {$activeChannel?.description || `${$activeGroup.member_count || $activeGroup.members?.length || 0} thành viên`}
              </span>
            </span>
          </div>
        </div>
        <div class="header-actions">
          <button class="header-action-btn" on:click={() => (showGroupMembersModal = true)} title="Xem thành viên & Quản lý nhóm">
            <Users size={19} />
          </button>
        </div>
      {:else}
        <div class="partner-info">
          <div class="avatar-wrap">
            <img src={$activeConversation.other_user.avatar_url} alt="avatar" class="header-avatar" />
            <span class="status-dot" class:online={isPartnerOnline}></span>
          </div>
          <div>
            <h3>{$activeConversation.other_user.display_name || $activeConversation.other_user.username}</h3>
            <span class="status-sub">
              {#if isPartnerTyping}
                <span class="typing-text">đang soạn tin...</span>
              {:else if isPartnerOnline}
                <span class="online-text">Đang hoạt động</span>
              {:else}
                <span class="offline-text">Ngoại tuyến</span>
              {/if}
            </span>
          </div>
        </div>
        <div class="header-actions">
          <button
            class="header-action-btn"
            on:click={() => initiateCall('audio')}
            title={isPartnerOnline ? 'Gọi thoại' : 'Bạn chat đang ngoại tuyến'}
          >
            <Phone size={18} />
          </button>
          <button
            class="header-action-btn video-call-btn"
            on:click={() => initiateCall('video')}
            title={isPartnerOnline ? 'Gọi Video' : 'Bạn chat đang ngoại tuyến'}
          >
            <Video size={18} />
          </button>
        </div>
      {/if}
    </div>

    <!-- Thanh Ghim Tin Nhắn Đa Tầng -->
    <PinnedMessagesBar
      pinnedMessages={$pinnedMessages}
      onScrollTo={scrollToMessage}
      onUnpin={unpinMessage}
    />

    <!-- Messages Body -->
    <div class="messages-viewport" bind:this={messagesContainer}>
      {#each $currentMessages as msg (msg.id)}
        {@const isMe = msg.sender_id === $currentUser.id}
        {@const groupedReactions = getGroupedReactions(msg.reactions)}
        <div class="message-row" class:me={isMe} id={`msg-${msg.id}`}>
          <!-- Thanh Công Cụ Tương Tác Nổi (Reaction Bar & Actions Toolbar) -->
          {#if !msg.is_deleted}
            <div class="msg-toolbar glass-card" class:toolbar-me={isMe}>
              <!-- 6 Emoji Phổ Biến -->
              <div class="quick-emojis">
                {#each QUICK_EMOJIS as emo}
                  <button
                    class="emoji-btn"
                    on:click={() => toggleReaction(msg, emo)}
                    title={`Thả ${emo}`}
                  >
                    {emo}
                  </button>
                {/each}
              </div>

              <div class="toolbar-divider"></div>

              <!-- Nút Trả lời -->
              <button class="tool-btn" on:click={() => startReply(msg)} title="Trả lời tin nhắn">
                <Reply size={15} />
              </button>

              <!-- Nút Luồng thảo luận (Thread) -->
              <button class="tool-btn" on:click={() => openThread(msg)} title="Mở luồng thảo luận">
                <MessageSquare size={14} />
              </button>

              <!-- Nút Ghim tin nhắn -->
              <button
                class="tool-btn"
                class:active-pin={msg.is_pinned}
                on:click={() => togglePin(msg)}
                title={msg.is_pinned ? 'Gỡ ghim tin nhắn' : 'Ghim tin nhắn'}
              >
                <Pin size={14} />
              </button>

              <!-- Nút Chuyển tiếp -->
              <button class="tool-btn" on:click={() => openForward(msg)} title="Chuyển tiếp">
                <Share2 size={14} />
              </button>

              <!-- Nút Hẹn giờ nhắc việc -->
              <button class="tool-btn" on:click={() => openReminder(msg)} title="Hẹn giờ nhắc việc">
                <Clock size={14} />
              </button>

              <!-- Nút Lưu vào Tin nhắn đã lưu (Cloud) -->
              <button class="tool-btn" on:click={() => saveToCloud(msg)} title="Lưu vào Tin nhắn đã lưu (Cloud)">
                <Bookmark size={14} />
              </button>

              <!-- Nút Sửa & Thu hồi (Chỉ hiện với tin của mình) -->
              {#if isMe}
                {#if msg.type === 'text'}
                  <button class="tool-btn" on:click={() => startEdit(msg)} title="Chỉnh sửa">
                    <Edit2 size={14} />
                  </button>
                {/if}
                <button class="tool-btn danger" on:click={() => deleteMessage(msg)} title="Thu hồi tin nhắn">
                  <Trash2 size={14} />
                </button>
              {/if}
            </div>
          {/if}

          <!-- Bong Bóng Tin Nhắn Chính -->
          <div class="bubble" class:bubble-me={isMe} class:bubble-other={!isMe}>
            <!-- Huy hiệu ghim góc tin nhắn -->
            {#if msg.is_pinned}
              <span class="pin-badge" title="Tin nhắn đã ghim">📌</span>
            {/if}

            <!-- Nguồn chuyển tiếp tin nhắn -->
            {#if msg.forward_from}
              <div class="forward-header">
                <Share2 size={12} class="forward-icon" />
                <span>
                  {msg.forward_from.is_anonymous ? 'Tin nhắn chuyển tiếp ẩn danh' : `Chuyển tiếp từ ${msg.forward_from.original_sender_name || 'người gửi'}`}
                </span>
              </div>
            {/if}

            <!-- Tên & Avatar thành viên gửi trong nhóm chat -->
            {#if isGroup && !isMe}
              <div class="group-sender-header">
                {#if msg.sender_avatar}
                  <img src={msg.sender_avatar} alt="avatar" class="bubble-sender-avatar" />
                {/if}
                <span class="bubble-sender-name">{msg.sender_name || 'Thành viên'}</span>
              </div>
            {/if}

            <!-- Khung Trích Dẫn Tin Nhắn Cũ (Reply Card) -->
            {#if msg.reply_to}
              <!-- svelte-ignore a11y_click_events_have_key_events -->
              <div
                class="reply-quote"
                role="button"
                tabindex="0"
                on:click={() => scrollToMessage(msg.reply_to.message_id)}
                title="Bấm để cuộn tới tin gốc"
              >
                <span class="quote-sender">{msg.reply_to.sender_name}</span>
                <span class="quote-text">{msg.reply_to.content}</span>
              </div>
            {/if}

            <!-- Nội dung tin nhắn theo trạng thái / loại -->
            {#if msg.is_deleted}
              <div class="deleted-msg">
                <span class="deleted-icon">🚫</span>
                <em>Tin nhắn đã được thu hồi</em>
              </div>
            {:else if msg.type === 'poll' || msg.poll_id}
              <PollCard message={msg} />
            {:else if msg.type === 'event' || msg.event_id}
              <EventCard message={msg} />
            {:else if msg.type === 'image'}
              <!-- svelte-ignore a11y_click_events_have_key_events -->
              <div
                class="image-bubble"
                role="button"
                tabindex="0"
                on:click={() => (selectedImage = { url: msg.content, name: msg.file_name || 'image' })}
              >
                <img src={msg.content} alt={msg.file_name || 'ảnh gửi'} loading="lazy" class="chat-image" />
              </div>
            {:else if msg.type === 'file'}
              <div class="file-card">
                <div class="file-icon-box">
                  <FileText size={22} />
                </div>
                <div class="file-info">
                  <span class="file-name" title={msg.file_name}>{msg.file_name || 'Tệp đính kèm'}</span>
                  {#if msg.file_size}
                    <span class="file-size">{formatFileSize(msg.file_size)}</span>
                  {/if}
                </div>
                <a
                  href={msg.content}
                  download={msg.file_name || 'file'}
                  target="_blank"
                  rel="noopener noreferrer"
                  class="file-dl-btn"
                  title="Tải tệp"
                >
                  <Download size={16} />
                </a>
              </div>
            {:else if msg.type === 'voice'}
              <AudioPlayer src={msg.content} />
            {:else}
              <MarkdownRenderer content={msg.content} />
            {/if}

            <!-- Thông Tin Phụ: Giờ, Đã sửa, Im lặng, Tích đọc -->
            <div class="msg-meta">
              {#if msg.is_silent}
                <BellOff size={12} class="silent-meta-icon" title="Tin nhắn gửi im lặng" />
              {/if}
              {#if msg.is_edited && !msg.is_deleted}
                <span class="edited-tag" title="Tin nhắn đã qua chỉnh sửa">(đã sửa)</span>
              {/if}
              <span class="timestamp">
                {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
              {#if isMe && !msg.is_deleted}
                <span class="receipt-icon" class:seen={msg.is_read} title={msg.is_read ? 'Đã xem' : 'Đã gửi'}>
                  {msg.is_read ? '✓✓' : '✓'}
                </span>
              {/if}
            </div>

            <!-- Gom Nhóm Reaction Dưới Bong Bóng -->
            {#if groupedReactions.length > 0 && !msg.is_deleted}
              <div class="reactions-badge-container">
                {#each groupedReactions as r}
                  <button
                    class="reaction-pill"
                    class:reacted-by-me={r.hasMe}
                    on:click={() => toggleReaction(msg, r.emoji)}
                    title={r.hasMe ? 'Bấm để hủy reaction' : 'Bấm để thả cùng reaction'}
                  >
                    <span class="pill-emoji">{r.emoji}</span>
                    <span class="pill-count">{r.count}</span>
                  </button>
                {/each}
              </div>
            {/if}
          </div>

          <!-- Nút xem luồng thảo luận nếu có phản hồi -->
          {#if msg.thread_count > 0 && !msg.is_deleted}
            <button class="thread-replies-pill" on:click={() => openThread(msg)}>
              <MessageSquare size={13} />
              <span>{msg.thread_count} câu trả lời trong luồng</span>
              <span class="view-thread-hint">Xem luồng ➔</span>
            </button>
          {/if}
        </div>
      {/each}

      <!-- Animation Đang Gõ Phím (Typing Dots) -->
      {#if isPartnerTyping}
        <div class="message-row">
          <div class="typing-bubble glass-card">
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
          </div>
        </div>
      {/if}
    </div>

    <!-- Thông báo đang tải file lên -->
    {#if isUploading}
      <div class="upload-indicator">
        <Loader2 size={16} class="spinner" />
        <span>{uploadProgressText}</span>
      </div>
    {/if}

    <!-- Input Footer & Action Preview Bar -->
    <div class="chat-footer glass-card">
      <input
        type="file"
        bind:this={fileInput}
        on:change={handleFileInputChange}
        style="display: none;"
      />

      <!-- Thanh Định Dạng Markdown -->
      {#if canSendInCurrentChannel}
        <MarkdownToolbar
          bind:textareaRef={textareaEl}
          onContentChange={(val) => {
            inputContent = val;
            onInputText();
          }}
        />
      {/if}

      <!-- Banner Chế độ chậm (Slow Mode) nếu đang cooldown -->
      {#if slowModeRemaining > 0}
        <div class="slowmode-banner">
          <span>⏳ Chế độ chậm đang bật: Vui lòng chờ {slowModeRemaining}s trước khi gửi tiếp...</span>
        </div>
      {/if}

      <!-- Thanh Banner Xem Trước Khi Đang Trả Lời (Reply Bar) -->
      {#if replyingTo}
        <div class="context-banner reply-banner">
          <div class="banner-content">
            <Reply size={15} class="banner-icon" />
            <div class="banner-text">
              <span class="banner-title">Trả lời <strong>{replyingTo.sender_name}</strong></span>
              <span class="banner-sub">{replyingTo.content}</span>
            </div>
          </div>
          <button class="banner-close" on:click={cancelReply} title="Hủy trả lời">
            <X size={16} />
          </button>
        </div>
      {/if}

      <!-- Thanh Banner Xem Trước Khi Đang Sửa Tin Nhắn (Edit Bar) -->
      {#if editingMessage}
        <div class="context-banner edit-banner">
          <div class="banner-content">
            <Edit2 size={15} class="banner-icon" />
            <div class="banner-text">
              <span class="banner-title">Đang chỉnh sửa tin nhắn</span>
              <span class="banner-sub">Nhấn Enter hoặc bấm nút Lưu để hoàn tất</span>
            </div>
          </div>
          <button class="banner-close" on:click={cancelEdit} title="Hủy chỉnh sửa">
            <X size={16} />
          </button>
        </div>
      {/if}

      {#if isGroup && !canSendInCurrentChannel}
        <!-- Banner Kênh Thông Báo 1 Chiều Chỉ Đọc Cho Thành Viên -->
        <div class="announcement-readonly-banner">
          <Megaphone size={16} class="banner-meg-icon" />
          <span>📢 Kênh thông báo: Chỉ Quản trị viên mới có thể gửi tin nhắn tại kênh này.</span>
        </div>
      {:else if isRecording}
        <!-- Thanh Ghi Âm Voice Note -->
        <div class="recording-bar">
          <div class="recording-status">
            <span class="rec-dot"></span>
            <span class="rec-text">Đang ghi âm...</span>
            <span class="rec-timer">{formatTime(recordingTime)}</span>
          </div>
          <div class="rec-actions">
            <button class="rec-btn cancel-btn" on:click={cancelRecording} title="Hủy ghi âm">
              <Trash2 size={18} />
            </button>
            <button class="rec-btn send-rec-btn" on:click={finishRecording} title="Gửi ghi âm">
              <Check size={18} />
            </button>
          </div>
        </div>
      {:else}
        <!-- Khung Soạn Thảo Tin Nhắn Bình Thường -->
        <div class="input-wrapper">
          {#if !editingMessage}
            <button
              class="action-icon-btn"
              on:click={() => fileInput.click()}
              title="Đính kèm ảnh hoặc tài liệu"
              disabled={isUploading}
            >
              <Paperclip size={19} />
            </button>

            <!-- Nút Bật/Tắt Gửi Im Lặng -->
            <button
              class="action-icon-btn silent-toggle-btn"
              class:active={isSilentSend}
              on:click={() => (isSilentSend = !isSilentSend)}
              title={isSilentSend ? 'Đang bật Gửi im lặng (Không chuông/rung)' : 'Gửi im lặng (Không gây chuông/rung phía người nhận)'}
            >
              {#if isSilentSend}
                <BellOff size={18} class="silent-active-icon" />
              {:else}
                <Bell size={18} />
              {/if}
            </button>

            <!-- Nút Lên Lịch Gửi Tin -->
            <button
              class="action-icon-btn"
              on:click={() => {
                if (!inputContent.trim()) {
                  alert('Vui lòng nhập nội dung tin nhắn trước khi lên lịch gửi!');
                  return;
                }
                showScheduleModal = true;
              }}
              title="Lên lịch hẹn giờ gửi tin"
            >
              <Clock size={18} />
            </button>

            <!-- Nút Tạo Bình Chọn Khảo Sát (Chỉ trong nhóm) -->
            {#if isGroup}
              <button
                class="action-icon-btn"
                on:click={() => (showCreatePollModal = true)}
                title="Tạo cuộc bình chọn / khảo sát ý kiến"
              >
                <BarChart2 size={18} />
              </button>
            {/if}
          {/if}

          <textarea
            rows="1"
            bind:this={textareaEl}
            placeholder={editingMessage ? 'Sửa tin nhắn... (Enter để Lưu)' : (isSilentSend ? '🔕 Gửi im lặng... (Enter để gửi)' : 'Nhập tin nhắn... (Hỗ trợ Markdown) hoặc dán ảnh (Ctrl + V)')}
            bind:value={inputContent}
            on:input={onInputText}
            on:keydown={handleKeyDown}
            disabled={isUploading || slowModeRemaining > 0}
          ></textarea>

          {#if !editingMessage}
            <button
              class="action-icon-btn mic-btn"
              on:click={startRecording}
              title="Ghi âm giọng nói (Voice note)"
              disabled={isUploading}
            >
              <Mic size={19} />
            </button>
          {/if}

          <button
            class="send-btn"
            class:edit-save-btn={!!editingMessage}
            class:silent-send-btn={isSilentSend && !editingMessage}
            on:click={handleSend}
            disabled={!inputContent.trim() || isUploading || slowModeRemaining > 0}
            title={editingMessage ? 'Lưu chỉnh sửa' : (isSilentSend ? 'Gửi im lặng' : 'Gửi')}
          >
            {#if editingMessage}
              <Check size={18} />
            {:else if isSilentSend}
              <BellOff size={18} />
            {:else}
              <Send size={18} />
            {/if}
          </button>
        </div>
      {/if}
    </div>
  </main>

  <!-- Slide-over Drawer Luồng Thảo Luận -->
  {#if activeThreadRoot}
    <ThreadDrawer
      rootMessage={activeThreadRoot}
      conversationID={$activeConversation?.conversation?.custom_id || ''}
      groupID={$activeGroup?.id || ''}
      partnerID={partnerID || ''}
      onClose={() => (activeThreadRoot = null)}
    />
  {/if}
</div>

<!-- Image Lightbox Modal Phóng To Toàn Màn Hình -->
{#if selectedImage}
  <ImageModal
    imageUrl={selectedImage.url}
    fileName={selectedImage.name}
    onClose={() => (selectedImage = null)}
  />
{/if}

<!-- Modal Quản Lý Thành Viên Nhóm -->
{#if showGroupMembersModal && $activeGroup}
  <GroupMembersModal
    groupID={$activeGroup.id}
    onClose={() => (showGroupMembersModal = false)}
  />
{/if}

<!-- Modal Chuyển Tiếp Tin Nhắn -->
{#if showForwardModal && messageToForward}
  <ForwardModal
    message={messageToForward}
    onClose={() => {
      showForwardModal = false;
      messageToForward = null;
    }}
  />
{/if}

<!-- Modal Lên Lịch Gửi Tin -->
{#if showScheduleModal}
  <ScheduleModal
    content={inputContent}
    conversationID={$activeConversation?.conversation?.custom_id || ''}
    groupID={$activeGroup?.id || ''}
    channelID={$activeChannel?.id || ''}
    receiverID={partnerID || ''}
    isSilent={isSilentSend}
    onClose={() => (showScheduleModal = false)}
    onScheduled={() => {
      inputContent = '';
      if (currentTargetId) {
        saveDraftLocallyAndRemote(currentTargetId, '', isGroup ? 'group' : 'direct');
      }
    }}
  />
{/if}

<!-- Modal Hẹn Giờ Nhắc Việc -->
{#if showReminderModal && messageForReminder}
  <ReminderModal
    message={messageForReminder}
    onClose={() => {
      showReminderModal = false;
      messageForReminder = null;
    }}
  />
{/if}

<!-- Modal Tạo Bình Chọn Khảo Sát -->
{#if showCreatePollModal && $activeGroup}
  <CreatePollModal
    groupID={$activeGroup.id}
    channelID={$activeChannel?.id || ''}
    onClose={() => (showCreatePollModal = false)}
  />
{/if}
{/if}

<style>
  .chat-viewport-wrapper {
    flex: 1;
    height: 100vh;
    display: flex;
    position: relative;
    overflow: hidden;
    min-width: 0;
  }

  .chat-area {
    flex: 1;
    height: 100vh;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .mobile-nav-trigger {
    display: none;
    margin-right: 10px;
    flex-shrink: 0;
  }

  /* Header */
  .chat-header {
    padding: 13px 22px;
    border-radius: 0;
    border-top: none;
    border-left: none;
    border-right: none;
    border-bottom: 2px solid var(--paper-border);
    box-shadow: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    background: var(--paper-card);
  }

  .partner-info {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
    flex: 1;
  }

  .avatar-wrap {
    position: relative;
    flex-shrink: 0;
  }

  .header-avatar {
    width: 44px;
    height: 44px;
    border-radius: 15px;
    object-fit: cover;
    border: 2px solid var(--paper-border-strong);
    box-shadow: 0 2px 0 var(--stamp-shadow);
    display: block;
  }

  .status-dot {
    position: absolute;
    bottom: -2px;
    right: -2px;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--offline-color);
    border: 2px solid var(--paper-card);
  }

  .status-dot.online {
    background: var(--online-color);
  }

  .partner-info h3 {
    font-size: 16.5px;
    font-weight: 900;
    color: var(--paper-ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .status-sub {
    font-size: 12px;
    font-weight: 700;
  }

  .online-text {
    color: var(--online-color);
  }

  .offline-text {
    color: var(--paper-dim);
  }

  .typing-text {
    color: var(--accent-primary);
    font-style: italic;
    animation: pulse 1.4s infinite;
  }

  @keyframes pulse {
    0%,
    100% {
      opacity: 0.55;
    }
    50% {
      opacity: 1;
    }
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  /* Tactile Square Header Action Buttons */
  .header-action-btn {
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border-strong);
    color: var(--paper-ink);
    width: 38px;
    height: 38px;
    border-radius: var(--radius-btn);
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 3px 0 var(--stamp-shadow);
    transition:
      transform var(--dur-fast) var(--ease-spring),
      background-color 150ms ease,
      border-color 150ms ease;
  }

  .header-action-btn:hover {
    transform: translateY(-2px);
    background: color-mix(in srgb, var(--pastel-honey) 28%, var(--paper-card));
    border-color: var(--honey);
  }

  .header-action-btn:active {
    transform: scale(0.9);
  }

  .video-call-btn:hover {
    background: color-mix(in srgb, var(--pastel-sky) 30%, var(--paper-card));
    border-color: var(--info-color);
    color: var(--info-color);
  }

  .group-sender-header {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 5px;
    padding-bottom: 4px;
    border-bottom: 1.5px dashed var(--paper-border);
  }

  .bubble-sender-avatar {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    object-fit: cover;
    border: 1px solid var(--paper-border-strong);
  }

  .bubble-sender-name {
    font-size: 11.5px;
    font-weight: 800;
    color: var(--accent-primary);
  }

  /* Messages Viewport */
  .messages-viewport {
    flex: 1;
    overflow-y: auto;
    padding: 24px 28px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .message-row {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    width: 100%;
    transition: background 0.3s;
  }

  .message-row.me {
    align-items: flex-end;
  }

  :global(.highlight-target) {
    animation: flashBackground 1.8s ease;
  }

  @keyframes flashBackground {
    0%,
    100% {
      background: transparent;
    }
    30% {
      background: color-mix(in srgb, var(--honey-light) 40%, transparent);
      border-radius: 14px;
    }
  }

  /* Floating Reaction & Action Toolbar */
  .msg-toolbar {
    position: absolute;
    top: -38px;
    display: none;
    align-items: center;
    gap: 3px;
    padding: 4px 8px;
    border-radius: var(--radius-pill);
    background: var(--paper-card);
    border: 1.5px solid var(--paper-border-strong);
    box-shadow: 0 3px 0 var(--stamp-shadow);
    z-index: 15;
  }

  .message-row:hover .msg-toolbar {
    display: flex;
    animation: cozyPopIn 180ms var(--ease-spring);
  }

  .message-row.me .msg-toolbar {
    right: 0;
  }

  .message-row:not(.me) .msg-toolbar {
    left: 0;
  }

  .quick-emojis {
    display: flex;
    align-items: center;
    gap: 2px;
  }

  .emoji-btn {
    background: transparent;
    border: none;
    font-size: 15px;
    padding: 2px 4px;
    cursor: pointer;
    border-radius: 8px;
    transition: transform 150ms var(--ease-spring);
  }

  .emoji-btn:hover {
    transform: scale(1.32) translateY(-2px);
  }

  .toolbar-divider {
    width: 1.5px;
    height: 16px;
    background: var(--paper-border);
    margin: 0 4px;
  }

  .tool-btn {
    background: transparent;
    border: none;
    color: var(--paper-muted);
    width: 27px;
    height: 27px;
    border-radius: 9px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: transform var(--dur-fast) var(--ease-spring), background-color 150ms ease, color 150ms ease;
  }

  .tool-btn:hover {
    color: var(--paper-ink);
    background: color-mix(in srgb, var(--pastel-honey) 26%, var(--paper-card));
    transform: translateY(-2px);
  }

  .tool-btn:active {
    transform: scale(0.9);
  }

  .tool-btn.danger:hover {
    color: var(--danger-color);
    background: color-mix(in srgb, var(--danger-color) 16%, var(--paper-card));
  }

  .tool-btn.active-pin {
    color: var(--honey-deep);
    background: color-mix(in srgb, var(--honey-light) 35%, var(--paper-card));
  }

  /* Storybook Tactile Message Bubbles */
  .bubble {
    max-width: min(68%, 620px);
    padding: 11px 15px;
    border-radius: var(--radius-card);
    position: relative;
    word-break: break-word;
  }

  .bubble-me {
    background: var(--bubble-me);
    color: var(--bubble-me-text);
    border: 1.5px solid var(--bubble-me-border);
    border-bottom-right-radius: 6px;
    box-shadow: 0 3px 0 var(--bubble-me-border);
  }

  .bubble-other {
    background: var(--bubble-other);
    color: var(--bubble-other-text);
    border: 1.5px solid var(--bubble-other-border);
    border-bottom-left-radius: 6px;
    box-shadow: 0 3px 0 var(--stamp-shadow);
  }

  /* Reply Quote Card */
  .reply-quote {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 6px 10px;
    margin-bottom: 8px;
    border-left: 3.5px solid var(--honey-light);
    background: rgba(0, 0, 0, 0.14);
    border-radius: 8px;
    cursor: pointer;
    transition: background 0.18s;
  }

  .bubble-other .reply-quote {
    background: var(--paper-soft);
    border-left-color: var(--accent-primary);
  }

  .reply-quote:hover {
    opacity: 0.9;
  }

  .quote-sender {
    font-size: 11px;
    font-weight: 800;
    color: var(--honey-light);
  }

  .bubble-other .quote-sender {
    color: var(--accent-primary);
  }

  .quote-text {
    font-size: 12px;
    opacity: 0.85;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 260px;
  }

  .deleted-msg {
    display: flex;
    align-items: center;
    gap: 6px;
    opacity: 0.72;
    font-size: 13px;
    padding: 2px 0;
  }

  .deleted-icon {
    font-size: 14px;
  }

  .msg-meta {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 6px;
    margin-top: 5px;
  }

  .edited-tag {
    font-size: 10.5px;
    opacity: 0.72;
    font-style: italic;
  }

  .timestamp {
    font-size: 10.5px;
    opacity: 0.72;
    font-weight: 700;
  }

  .receipt-icon {
    font-size: 11px;
    font-weight: 800;
    opacity: 0.65;
    letter-spacing: -0.5px;
    display: inline-flex;
    align-items: center;
  }

  .receipt-icon.seen {
    color: var(--honey-light);
    opacity: 1;
  }

  /* Reaction Pills */
  .reactions-badge-container {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    margin-top: 7px;
  }

  .reaction-pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 8px;
    border-radius: var(--radius-pill);
    background: var(--paper-card);
    border: 1.5px solid var(--paper-border-strong);
    color: var(--paper-ink);
    font-size: 11.5px;
    font-weight: 800;
    cursor: pointer;
    box-shadow: 0 2px 0 var(--stamp-shadow);
    transition: transform var(--dur-fast) var(--ease-spring);
  }

  .reaction-pill:hover {
    transform: translateY(-2px);
  }

  .reaction-pill:active {
    transform: scale(0.92);
  }

  .reaction-pill.reacted-by-me {
    background: var(--honey-light);
    border-color: var(--honey-deep);
    color: var(--honey-ink);
    box-shadow: 0 2px 0 var(--stamp-shadow-honey);
  }

  .pill-emoji {
    font-size: 12.5px;
  }

  .pill-count {
    font-weight: 900;
  }

  /* Media Bubbles */
  .image-bubble {
    cursor: pointer;
    overflow: hidden;
    border-radius: 14px;
    border: 1.5px solid rgba(43, 51, 24, 0.14);
    transition: transform 0.2s var(--ease-spring);
  }

  .image-bubble:hover {
    transform: scale(1.015);
  }

  .chat-image {
    max-width: 320px;
    max-height: 260px;
    border-radius: 12px;
    display: block;
    object-fit: cover;
  }

  .file-card {
    display: flex;
    align-items: center;
    gap: 11px;
    padding: 6px 4px;
    min-width: 210px;
    max-width: 300px;
  }

  .file-icon-box {
    width: 38px;
    height: 38px;
    border-radius: 11px;
    background: color-mix(in srgb, var(--honey-light) 35%, var(--paper-card));
    border: 1.5px solid var(--honey-deep);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--honey-ink);
    flex-shrink: 0;
  }

  .file-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .file-name {
    font-size: 13px;
    font-weight: 800;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .file-size {
    font-size: 11px;
    opacity: 0.72;
    margin-top: 2px;
  }

  .file-dl-btn {
    width: 34px;
    height: 34px;
    border-radius: 11px;
    background: var(--paper-card);
    border: 1.5px solid var(--paper-border-strong);
    color: var(--paper-ink);
    display: flex;
    align-items: center;
    justify-content: center;
    text-decoration: none;
    box-shadow: 0 2px 0 var(--stamp-shadow);
    transition: transform var(--dur-fast) var(--ease-spring);
    flex-shrink: 0;
  }

  .file-dl-btn:hover {
    transform: translateY(-2px);
    background: var(--honey-light);
  }

  /* Upload Indicator */
  .upload-indicator {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 22px;
    background: color-mix(in srgb, var(--pastel-sky) 24%, var(--paper-card));
    border-top: 1.5px solid var(--paper-border);
    font-size: 12.5px;
    font-weight: 800;
    color: var(--paper-ink);
  }

  :global(.spinner) {
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    100% {
      transform: rotate(360deg);
    }
  }

  /* Typing Indicator */
  .typing-bubble {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 10px 16px;
    border-radius: var(--radius-card);
    border-bottom-left-radius: 6px;
  }

  .typing-dot {
    width: 7px;
    height: 7px;
    background: var(--accent-primary);
    border-radius: 50%;
    animation: typingBounce 1.4s infinite ease-in-out both;
  }

  .typing-dot:nth-child(1) {
    animation-delay: -0.32s;
  }

  .typing-dot:nth-child(2) {
    animation-delay: -0.16s;
  }

  @keyframes typingBounce {
    0%,
    80%,
    100% {
      transform: scale(0.35);
      opacity: 0.4;
    }
    40% {
      transform: scale(1);
      opacity: 1;
    }
  }

  /* Footer & Composer */
  .chat-footer {
    padding: 12px 22px 16px;
    border-radius: 0;
    border-left: none;
    border-right: none;
    border-bottom: none;
    border-top: 2px solid var(--paper-border);
    box-shadow: none;
    background: var(--paper-card);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .context-banner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 14px;
    border-radius: 14px;
    animation: cozyPopIn 220ms var(--ease-spring);
  }

  .reply-banner {
    background: color-mix(in srgb, var(--pastel-lavender) 22%, var(--paper-card));
    border: 1.5px solid color-mix(in srgb, var(--pastel-lavender) 55%, var(--paper-border));
  }

  .edit-banner {
    background: color-mix(in srgb, var(--pastel-sky) 22%, var(--paper-card));
    border: 1.5px solid color-mix(in srgb, var(--pastel-sky) 55%, var(--paper-border));
  }

  .banner-content {
    display: flex;
    align-items: center;
    gap: 10px;
    overflow: hidden;
  }

  :global(.banner-icon) {
    color: var(--accent-primary);
    flex-shrink: 0;
  }

  .banner-text {
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .banner-title {
    font-size: 12.5px;
    color: var(--paper-ink);
  }

  .banner-sub {
    font-size: 11.5px;
    color: var(--paper-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .banner-close {
    background: var(--paper-card);
    border: 1.5px solid var(--paper-border);
    color: var(--paper-muted);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 10px;
  }

  .banner-close:hover {
    color: var(--paper-ink);
    border-color: var(--honey);
  }

  .input-wrapper {
    display: flex;
    align-items: center;
    gap: 8px;
    background: var(--paper-soft);
    border: 1.5px solid var(--paper-border-strong);
    border-radius: var(--radius-card);
    padding: 7px 12px;
    transition: border-color 180ms ease, box-shadow 180ms ease;
  }

  .input-wrapper:focus-within {
    border-color: var(--accent-primary);
    background: var(--paper-card);
    box-shadow: 0 0 0 3px var(--border-focus);
  }

  .input-wrapper textarea {
    flex: 1;
    background: transparent;
    border: none;
    color: var(--paper-ink);
    font-size: 14px;
    font-weight: 700;
    outline: none;
    resize: none;
    font-family: inherit;
    max-height: 104px;
    line-height: 1.45;
  }

  /* Square Tactile Composer Icon Buttons */
  .action-icon-btn {
    background: var(--paper-card);
    border: 1.5px solid var(--paper-border);
    color: var(--paper-muted);
    width: 34px;
    height: 34px;
    border-radius: var(--radius-btn);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 2px 0 var(--stamp-shadow);
    transition: transform var(--dur-fast) var(--ease-spring), background-color 150ms ease, color 150ms ease;
    flex-shrink: 0;
  }

  .action-icon-btn:hover:not(:disabled) {
    color: var(--paper-ink);
    background: color-mix(in srgb, var(--honey-light) 26%, var(--paper-card));
    border-color: var(--honey);
    transform: translateY(-2px);
  }

  .action-icon-btn:active:not(:disabled) {
    transform: scale(0.9);
  }

  .mic-btn:hover:not(:disabled) {
    color: var(--info-color);
    border-color: var(--info-color);
  }

  /* 3D Stamp Send Button */
  .send-btn {
    background: var(--accent-primary);
    border: 1.5px solid var(--accent-deep);
    color: #fffaf0;
    width: 40px;
    height: 38px;
    border-radius: var(--radius-btn);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 3px 0 var(--stamp-shadow-accent);
    transition: transform var(--dur-fast) var(--ease-spring), box-shadow var(--dur-fast) ease;
    flex-shrink: 0;
  }

  .send-btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  .send-btn:not(:disabled):hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 0 var(--stamp-shadow-accent);
  }

  .send-btn:not(:disabled):active {
    transform: translateY(2px);
    box-shadow: 0 1px 0 var(--stamp-shadow-accent);
  }

  .edit-save-btn {
    background: var(--success-color);
    border-color: #2f7239;
    box-shadow: 0 3px 0 #2f7239;
  }

  /* Recording Bar */
  .recording-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: color-mix(in srgb, var(--danger-color) 14%, var(--paper-card));
    border: 1.5px solid color-mix(in srgb, var(--danger-color) 42%, var(--paper-border));
    border-radius: var(--radius-card);
    padding: 9px 16px;
  }

  .recording-status {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .rec-dot {
    width: 10px;
    height: 10px;
    background: var(--danger-color);
    border-radius: 50%;
    animation: blink 1s infinite alternate;
  }

  @keyframes blink {
    0% {
      opacity: 0.35;
      transform: scale(0.9);
    }
    100% {
      opacity: 1;
      transform: scale(1.1);
    }
  }

  .rec-text {
    font-size: 13px;
    color: var(--danger-deep);
    font-weight: 800;
  }

  :global([data-theme='dark']) .rec-text {
    color: #fca5a5;
  }

  .rec-timer {
    font-family: var(--font-mono);
    font-size: 13.5px;
    font-weight: 800;
    color: var(--paper-ink);
    background: var(--paper-card);
    border: 1.5px solid var(--paper-border-strong);
    padding: 2px 9px;
    border-radius: 8px;
  }

  .rec-actions {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .rec-btn {
    width: 36px;
    height: 36px;
    border-radius: var(--radius-btn);
    border: 1.5px solid transparent;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: transform var(--dur-fast) var(--ease-spring);
  }

  .cancel-btn {
    background: var(--paper-card);
    border-color: var(--paper-border-strong);
    color: var(--danger-color);
    box-shadow: 0 2px 0 var(--stamp-shadow);
  }

  .send-rec-btn {
    background: var(--success-color);
    border-color: #2f7239;
    color: #fffaf0;
    box-shadow: 0 3px 0 #2f7239;
  }

  .rec-btn:hover {
    transform: translateY(-2px);
  }

  .rec-btn:active {
    transform: scale(0.9);
  }

  /* Pin Badge */
  .pin-badge {
    position: absolute;
    top: -10px;
    right: 10px;
    font-size: 11px;
    background: var(--honey-light);
    border: 1.5px solid var(--honey-deep);
    border-radius: var(--radius-pill);
    padding: 2px 6px;
    box-shadow: 0 2px 0 var(--stamp-shadow-honey);
    line-height: 1;
  }

  /* Forward Snippet */
  .forward-header {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 11px;
    font-weight: 800;
    color: var(--honey-light);
    margin-bottom: 6px;
    padding-bottom: 4px;
    border-bottom: 1.5px dashed rgba(255, 250, 240, 0.3);
  }

  .bubble-other .forward-header {
    color: var(--info-color);
    border-bottom-color: var(--paper-border);
  }

  :global(.forward-icon) {
    flex-shrink: 0;
  }

  /* Thread Pill */
  .thread-replies-pill {
    margin-top: 7px;
    background: color-mix(in srgb, var(--pastel-lavender) 24%, var(--paper-card));
    border: 1.5px solid color-mix(in srgb, var(--pastel-lavender) 60%, var(--paper-border));
    color: var(--paper-ink);
    padding: 5px 12px;
    border-radius: var(--radius-pill);
    font-size: 12px;
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    box-shadow: 0 2px 0 var(--stamp-shadow);
    transition: transform var(--dur-fast) var(--ease-spring);
  }

  .thread-replies-pill:hover {
    transform: translateY(-2px);
    background: color-mix(in srgb, var(--pastel-lavender) 38%, var(--paper-card));
  }

  /* Slow Mode & Silent */
  .slowmode-banner {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 7px 12px;
    background: color-mix(in srgb, var(--pastel-honey) 28%, var(--paper-card));
    border: 1.5px solid var(--honey);
    border-radius: 12px;
    color: var(--paper-ink);
    font-size: 12px;
    font-weight: 800;
  }

  .silent-toggle-btn.active {
    color: var(--danger-color);
    border-color: var(--danger-color);
    background: color-mix(in srgb, var(--danger-color) 14%, var(--paper-card));
  }

  :global(.silent-active-icon) {
    color: var(--danger-color);
  }

  .silent-send-btn {
    background: var(--paper-muted) !important;
    border-color: var(--paper-ink) !important;
    box-shadow: 0 3px 0 var(--paper-ink) !important;
  }

  :global(.silent-meta-icon) {
    opacity: 0.75;
    margin-right: 2px;
  }

  /* Channel Header & Announcement Badges */
  .chan-badge-icon {
    width: 42px;
    height: 42px;
    border-radius: 14px;
    background: color-mix(in srgb, var(--pastel-sky) 28%, var(--paper-card));
    border: 1.5px solid color-mix(in srgb, var(--pastel-sky) 65%, var(--paper-border));
    color: var(--info-color);
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 2px 0 var(--stamp-shadow);
  }

  .chan-badge-icon.announcement {
    background: color-mix(in srgb, var(--pastel-honey) 34%, var(--paper-card));
    border-color: var(--honey-deep);
    color: var(--honey-ink);
  }

  .chan-title-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .announcement-pill {
    padding: 2px 9px;
    border-radius: var(--radius-pill);
    background: var(--honey-light);
    border: 1.5px solid var(--honey-deep);
    color: var(--honey-ink);
    font-size: 11px;
    font-weight: 800;
  }

  .chan-desc-text {
    color: var(--paper-muted);
    font-size: 12px;
  }

  .announcement-readonly-banner {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 13px 18px;
    border-radius: var(--radius-card);
    background: color-mix(in srgb, var(--pastel-honey) 26%, var(--paper-card));
    border: 1.5px dashed var(--honey-deep);
    color: var(--paper-ink);
    font-size: 13px;
    font-weight: 800;
    text-align: center;
  }

  /* Responsive */
  @media (max-width: 768px) {
    .mobile-nav-trigger {
      display: inline-flex;
    }

    .chat-header {
      padding: 11px 14px;
    }

    .messages-viewport {
      padding: 16px 14px;
    }

    .bubble {
      max-width: 86%;
    }

    .chat-footer {
      padding: 10px 12px 14px;
    }
  }
</style>
