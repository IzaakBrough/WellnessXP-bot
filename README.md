# WellnessXP Discord Bot

A powerful Discord bot that turns personal wellness into a fun, point-based game. Track workouts, meditation, reading, and more while competing with friends on customizable leaderboards.

## ✨ Features

- 🏆 **Points-based reward system** for daily habits and wellness activities
- 🔥 **Streak tracking** with bonus points every 5 consecutive days
- 🎮 **Gamified progress tracking** with visual cards and leaderboards
- ⚙️ **Fully customizable activities** - add, remove, or modify any habit
- 📊 **Visual progress tracking** with custom-designed Canvas cards
- 👥 **Community competition** through interactive leaderboards
- 🛡️ **Admin system** for server customization and management
- 📱 **Beautiful UI** with emoji-rich responses and professional graphics

## 🚀 Setup

### Prerequisites
- Node.js 16.0 or higher
- A Discord Bot Token
- Canvas dependencies for image generation

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/discord-motivator
   cd discord-motivator
   ```

2. **Install dependencies**
   ```bash
   npm install discord.js canvas dotenv
   ```

3. **Create environment file**
   ```bash
   # Create .env file in root directory
   DISCORD_TOKEN=your_bot_token_here
   OWNER_ID=your_discord_user_id
   ```

4. **Run the bot**
   ```bash
   node index.js
   ```

### Discord Bot Setup

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Create a new application and bot
3. Copy the bot token to your `.env` file
4. Enable these bot permissions:
   - Send Messages
   - Read Message History
   - Attach Files
   - Use Slash Commands (optional)
5. Invite bot to your server with the generated invite link

## 📖 Commands

### User Commands

| Command | Description | Example |
|---------|-------------|---------|
| `!log` | Show all available activities | `!log` |
| `!log <activity>` | Log an activity for points | `!log gym` |
| `!points` | Check your points and streak | `!points` |
| `!leaderboard` | View top 10 users | `!leaderboard` |
| `!help` | Show all commands | `!help` |
| `!ping` | Test bot responsiveness | `!ping` |

### Admin Commands

| Command | Description | Example |
|---------|-------------|---------|
| `!addactivity <key> <points> [maxPerDay] [emoji] <name>` | Add new activity | `!addactivity running 4 1 🏃 Running 30min` |
| `!removeactivity <key>` | Remove activity | `!removeactivity running` |
| `!modifyactivity <key> <field> <value>` | Modify activity | `!modifyactivity gym points 6` |
| `!addadmin <@user>` | Add admin user | `!addadmin @username` |
| `!removeadmin <@user>` | Remove admin user | `!removeadmin @username` |

#### Modifiable Fields
- `points` - Point value for the activity
- `maxperday` - Maximum times per day (prevents spam)
- `emoji` - Display emoji for the activity
- `name` - Display name for the activity

## 🎯 Default Activities

| Activity | Points | Emoji | Description |
|----------|--------|-------|-------------|
| gym | 5 | 🏋️ | Gym workout |
| meditation | 3 | 🧘 | Meditation (10+ min) |
| meditation20 | 4 | 🧘 | Meditation (20+ min) |
| journaling | 2 | 📓 | Journaling |
| sleep | 2 | 🛌 | 8+ hours sleep |
| coldshower | 3 | 🧼 | Cold shower |
| reading | 2 | 📚 | Reading (20+ min) |
| reading1h | 3 | 📚 | Reading (1+ hour) |
| healthyeating | 2 | 🍎 | Healthy eating day |
| water | 1 | 💧 | Water 2L+ |

## 🔥 Streak System

- **Daily streaks** are tracked automatically
- **Bonus points** awarded every 5 consecutive days
- **Streak resets** if you miss a day
- **Visual streak counter** shown in points display
- **Streak bonuses** scale with streak length (1 bonus point per 5-day milestone)

## 🎨 Visual Features

### Points Card
- Custom-designed Canvas graphics
- User avatar with decorative borders
- Points display with progress bar
- Streak counter with fire emoji
- Milestone tracking system

### Leaderboard
- Top 10 users with rankings
- Medal system (🥇🥈🥉) for top 3
- User avatars and profile pictures
- Professional styling with borders and colors
- Alternating row colors for readability

## 🛠️ Customization

### Adding Custom Activities
```bash
!addactivity yoga 3 1 🧘‍♀️ Yoga session 30min
```

### Modifying Existing Activities
```bash
!modifyactivity gym points 6        # Change points
!modifyactivity gym maxperday 2     # Allow twice per day
!modifyactivity gym emoji 💪        # Change emoji
!modifyactivity gym name Gym Session # Change display name
```

### Admin Management
```bash
!addadmin @moderator     # Give admin permissions
!removeadmin @oldmod     # Remove admin permissions
```

## 🔧 Technical Details

### Built With
- **Discord.js v14** - Discord API wrapper
- **Canvas** - Image generation for cards
- **Node.js** - Runtime environment
- **dotenv** - Environment variable management

### Data Storage
- **In-memory storage** (Maps) for current implementation
- **Persistent storage** can be added with databases like SQLite, MongoDB, or PostgreSQL
- **Daily logs** prevent activity spam
- **Streak tracking** with date validation

### Performance
- **Efficient Canvas rendering** for visual elements
- **Cached user data** in memory for fast access
- **Rate limiting** through daily activity limits
- **Error handling** for avatar loading and API calls

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Issues**: Report bugs or request features via GitHub Issues
- **Discord**: Join our support server [Discord Server Link]
- **Documentation**: Check the wiki for advanced setup guides

## 🎮 Example Usage

```
User: !log gym
Bot: ✅ Gym workout logged! +5 points
     🔥 3 day streak!
     🏆 Total points: 23

User: !points
Bot: [Displays beautiful points card with avatar, points, and streak]

User: !leaderboard
Bot: [Shows top 10 users with rankings and points]

Admin: !addactivity swimming 4 1 🏊 Swimming 30min
Bot: ✅ Added activity: 🏊 Swimming 30min (4 pts, max 1/day)
```

---

Built with ❤️ for the Discord community. Help your server build better habits together!