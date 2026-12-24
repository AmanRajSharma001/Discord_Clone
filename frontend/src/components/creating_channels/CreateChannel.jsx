import { useEffect, useState } from "react";
import "./CreateChannel.css";

function getChannelIcon(type, isPrivate) {
  if (type === "text") {
    return isPrivate ? (
      <svg aria-hidden="true" width="22" height="22" fill="none" viewBox="0 0 24 24">
        <path fill="currentColor" fillRule="evenodd" d="M16 4h.5v-.5a2.5 2.5 0 0 1 5 0V4h.5a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm4-.5V4h-2v-.5a1 1 0 1 1 2 0Z" clipRule="evenodd" />
        <path fill="currentColor" d="M12.5 8c.28 0 .5.22.5.5V9c0 .1 0 .2.02.31.03.34-.21.69-.56.69H9.85l-.67 4h4.97l.28-1.68c.06-.34.44-.52.77-.43a3 3 0 0 0 .8.11c.27 0 .47.24.43.5l-.25 1.5H20a1 1 0 1 1 0 2h-4.15l-.86 5.16a1 1 0 0 1-1.98-.32l.8-4.84H8.86l-.86 5.16A1 1 0 0 1 6 20.84L6.82 16H3a1 1 0 1 1 0-2h4.15l.67-4H4a1 1 0 1 1 0-2h4.15l.86-5.16a1 1 0 1 1 1.98.32L10.19 8h2.31Z" />
      </svg>
    ) : (
      <svg aria-hidden="true" width="22" height="22" fill="none" viewBox="0 0 24 24">
        <path fill="currentColor" fillRule="evenodd" d="M10.99 3.16A1 1 0 1 0 9 2.84L8.15 8H4a1 1 0 0 0 0 2h3.82l-.67 4H3a1 1 0 1 0 0 2h3.82l-.8 4.84a1 1 0 0 0 1.97.32L8.85 16h4.97l-.8 4.84a1 1 0 0 0 1.97.32l.86-5.16H20a1 1 0 1 0 0-2h-3.82l.67-4H21a1 1 0 1 0 0-2h-3.82l.8-4.84a1 1 0 1 0-1.97-.32L15.15 8h-4.97l.8-4.84ZM14.15 14l.67-4H9.85l-.67 4h4.97Z" clipRule="evenodd" />
      </svg>
    );
  }

  if (type === "voice") {
    return isPrivate ? (
      <svg aria-hidden="true" width="22" height="22" fill="none" viewBox="0 0 24 24">
        <path fill="currentColor" fillRule="evenodd" d="M16 4h.5v-.5a2.5 2.5 0 0 1 5 0V4h.5a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm4-.5V4h-2v-.5a1 1 0 1 1 2 0Z" clipRule="evenodd" />
        <path fill="currentColor" d="M11 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1h-.06a1 1 0 0 1-.74-.32L5.92 17H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h2.92l4.28-4.68a1 1 0 0 1 .74-.32H11ZM20.5 12c-.28 0-.5.22-.52.5a7 7 0 0 1-5.13 6.25c-.48.13-.85.55-.85 1.05v.03c0 .6.52 1.06 1.1.92a9 9 0 0 0 6.89-8.25.48.48 0 0 0-.49-.5h-1ZM16.5 12c-.28 0-.5.23-.54.5a3 3 0 0 1-1.33 2.02c-.35.23-.63.6-.63 1.02v.14c0 .63.59 1.1 1.16.83a5 5 0 0 0 2.82-4.01c.02-.28-.2-.5-.48-.5h-1Z" />
      </svg>
    ) : (
      <svg aria-hidden="true" width="22" height="22" fill="none" viewBox="0 0 24 24">
        <path fill="currentColor" d="M12 3a1 1 0 0 0-1-1h-.06a1 1 0 0 0-.74.32L5.92 7H3a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h2.92l4.28 4.68a1 1 0 0 0 .74.32H11a1 1 0 0 0 1-1V3ZM15.1 20.75c-.58.14-1.1-.33-1.1-.92v-.03c0-.5.37-.92.85-1.05a7 7 0 0 0 0-13.5A1.11 1.11 0 0 1 14 4.2v-.03c0-.6.52-1.06 1.1-.92a9 9 0 0 1 0 17.5Z" />
        <path fill="currentColor" d="M15.16 16.51c-.57.28-1.16-.2-1.16-.83v-.14c0-.43.28-.8.63-1.02a3 3 0 0 0 0-5.04c-.35-.23-.63-.6-.63-1.02v-.14c0-.63.59-1.1 1.16-.83a5 5 0 0 1 0 9.02Z" />
      </svg>
    );
  }

  return isPrivate ? (
    <svg aria-hidden="true" width="22" height="22" fill="none" viewBox="0 0 24 24">
      <path fill="currentColor" fillRule="evenodd" d="M16 4h.5v-.5a2.5 2.5 0 0 1 5 0V4h.5a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm4-.5V4h-2v-.5a1 1 0 1 1 2 0Z" clipRule="evenodd" />
      <path fill="currentColor" d="M13.58 3.23c.24-.33.16-.86-.24-.96C12.59 2.1 11.8 2 11 2c-4.97 0-9 3.58-9 8 0 1.5.47 2.91 1.28 4.11.14.21.12.49-.06.67l-1.51 1.51A1 1 0 0 0 2.4 18h5.1a.5.5 0 0 0 .49-.5c0-3.17 2-5.82 4.77-6.94.29-.11.43-.45.34-.75A3 3 0 0 1 13 9V5c0-.66.22-1.28.58-1.77ZM18.91 12.98a5.45 5.45 0 0 1 2.18 6.2c-.1.33-.09.68.1.96l.83 1.32a1 1 0 0 1-.84 1.54h-5.5A5.6 5.6 0 0 1 10 17.5a5.6 5.6 0 0 1 5.68-5.5c1.2 0 2.32.36 3.23.98Z" />
    </svg>
  ) : (
    <svg aria-hidden="true" width="22" height="22" fill="none" viewBox="0 0 24 24">
      <path fill="currentColor" d="M18.91 12.98a5.45 5.45 0 0 1 2.18 6.2c-.1.33-.09.68.1.96l.83 1.32a1 1 0 0 1-.84 1.54h-5.5A5.6 5.6 0 0 1 10 17.5a5.6 5.6 0 0 1 5.68-5.5c1.2 0 2.32.36 3.23.98Z" />
      <path fill="currentColor" d="M19.24 10.86c.32.16.72-.02.74-.38L20 10c0-4.42-4.03-8-9-8s-9 3.58-9 8c0 1.5.47 2.91 1.28 4.11.14.21.12.49-.06.67l-1.51 1.51A1 1 0 0 0 2.4 18h5.1a.5.5 0 0 0 .49-.5c0-4.2 3.5-7.5 7.68-7.5 1.28 0 2.5.3 3.56.86Z" />
    </svg>
  );
}

const CHANNEL_TYPES = [
  {
    type: "text",
    name: "Text",
    description: "Send messages, images, GIFs, emoji, opinions, and puns.",
  },
  {
    type: "voice",
    name: "Voice",
    description: "Hang out together with voice, video, and screen share.",
  },
  {
    type: "forum",
    name: "Forum",
    description: "Create a space for organized discussions.",
  },
];

function CreateChannel({ category, categories = [], onClose }) {
  const availableCategories =
    categories.length > 0 ? categories : category ? [category] : [];

  const [selectedCategoryId, setSelectedCategoryId] = useState(
    category?.id ?? availableCategories[0]?.id ?? ""
  );
  const [channelType, setChannelType] = useState("text");
  const [channelName, setChannelName] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const activeCategory =
    availableCategories.find((cat) => String(cat.id) === String(selectedCategoryId)) ||
    category;

  const handleNameChange = (e) => {
    let value = e.target.value;
    if (channelType !== "voice") {
      value = value.toLowerCase().replace(/\s+/g, "-");
    }
    setChannelName(value);
    if (notice) setNotice("");
  };

  const handleTypeChange = (type) => {
    setChannelType(type);
    if (type !== "voice") {
      setChannelName((prev) => prev.toLowerCase().replace(/\s+/g, "-"));
    }
    if (notice) setNotice("");
  };

  const handleCreateChannel = (e) => {
    e.preventDefault();
    const trimmed = channelName.trim();
    if (!trimmed) return;

    setNotice(
      `Ready to create ${isPrivate ? "private " : ""}${channelType} channel "#${trimmed}" in ${
        activeCategory?.name || "category"
      } — backend channel creation endpoint is pending.`
    );
  };

  return (
    <div
      className="create-channel-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-channel-title"
    >
      <form
        className="create-channel-modal"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleCreateChannel}
      >
        <div className="create-channel-header">
          <div>
            <h1 id="create-channel-title">Create Channel</h1>
            <p>in {activeCategory?.name || "Server"}</p>
          </div>
          <button
            type="button"
            className="channel-close-button"
            onClick={onClose}
            aria-label="Close"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {availableCategories.length > 1 && (
          <div className="channel-category-section">
            <label htmlFor="create-channel-category">Category</label>
            <div className="channel-category-select-wrap">
              <select
                id="create-channel-category"
                value={selectedCategoryId}
                onChange={(e) => setSelectedCategoryId(e.target.value)}
              >
                {availableCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              <svg
                className="channel-category-chevron"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>
          </div>
        )}

        <div className="channel-type-section">
          <h3>Channel Type</h3>

          {CHANNEL_TYPES.map((item) => (
            <label
              key={item.type}
              className={`channel-type-option ${channelType === item.type ? "selected" : ""}`}
            >
              <span className="channel-type-icon">
                {getChannelIcon(item.type, isPrivate)}
              </span>

              <div className="channel-type-info">
                <h4>{item.name}</h4>
                <p>{item.description}</p>
              </div>

              <input
                type="radio"
                name="channelType"
                checked={channelType === item.type}
                onChange={() => handleTypeChange(item.type)}
              />
            </label>
          ))}
        </div>

        <div className="channel-name-section">
          <h3>Channel Name</h3>

          <div className="channel-name-input">
            <span>{getChannelIcon(channelType, isPrivate)}</span>
            <input
              type="text"
              placeholder={channelType === "voice" ? "New Voice Channel" : "new-channel"}
              aria-label="Channel name"
              value={channelName}
              onChange={handleNameChange}
              maxLength={100}
              autoFocus
            />
          </div>
        </div>

        <div className="private-channel-section">
          <div className="private-channel-header">
            <h3>
              <svg aria-hidden="true" width="16" height="16" fill="none" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  fillRule="evenodd"
                  d="M6 9h1V6a5 5 0 0 1 10 0v3h1a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3Zm9-3v3H9V6a3 3 0 1 1 6 0Zm-1 8a2 2 0 0 1-1 1.73V18a1 1 0 1 1-2 0v-2.27A2 2 0 1 1 14 14Z"
                  clipRule="evenodd"
                />
              </svg>
              Private Channel
            </h3>
            <button
              type="button"
              role="switch"
              aria-label="Private Channel"
              aria-checked={isPrivate}
              className={`private-channel-toggle ${isPrivate ? "enabled" : ""}`}
              onClick={() => setIsPrivate((prev) => !prev)}
            >
              <span className="private-toggle-thumb" aria-hidden="true">
                {isPrivate ? (
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#23a559" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#80848e" strokeWidth="3.5" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                )}
              </span>
            </button>
          </div>

          <p>Only selected members and roles will be able to view this channel.</p>
        </div>

        {notice && (
          <div className="create-channel-notice" role="status">
            {notice}
          </div>
        )}

        <div className="create-channel-footer">
          <button type="button" className="channel-cancel-button" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            className="channel-create-button"
            disabled={!channelName.trim()}
          >
            Create Channel
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateChannel;
