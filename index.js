require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');
const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent] });
const { createCanvas, loadImage } = require('canvas');
const { AttachmentBuilder } = require('discord.js');

const TOKEN = process.env.DISCORD_TOKEN; // add your bot token to .env file

client.once('ready', () => {
    console.log(`WellnessXP Bot logged in as ${client.user.tag}!`);
});

// Point system data storage (in-memory for now)
const userPoints = new Map();
const dailyLogs = new Map(); // Track daily activities to prevent spam
const userStreaks = new Map(); // Track user streaks
const adminUsers = new Set(); // Store admin user IDs

const activities = {
    'gym': { points: 5, maxPerDay: 1, emoji: '🏋️', name: 'Gym workout' },
    'meditation': { points: 3, maxPerDay: 1, emoji: '🧘', name: 'Meditation (10+ min)' },
    'meditation20': { points: 4, maxPerDay: 1, emoji: '🧘', name: 'Meditation (20+ min)' },
    'journaling': { points: 2, maxPerDay: 1, emoji: '📓', name: 'Journaling' },
    'sleep': { points: 2, maxPerDay: 1, emoji: '🛌', name: '8+ hours sleep' },
    'coldshower': { points: 3, maxPerDay: 1, emoji: '🧼', name: 'Cold shower' },
    'reading': { points: 2, maxPerDay: 1, emoji: '📚', name: 'Reading (20+ min)' },
    'reading1h': { points: 3, maxPerDay: 1, emoji: '📚', name: 'Reading (1+ hour)' },
    'healthyeating': { points: 2, maxPerDay: 1, emoji: '🍎', name: 'Healthy eating day' },
    'water': { points: 1, maxPerDay: 1, emoji: '💧', name: 'Water 2L+' }
};

function getUserKey(userId) {
    const today = new Date().toDateString();
    return `${userId}-${today}`;
}

function addPoints(userId, activity) {
    const userKey = getUserKey(userId);
    const activityData = activities[activity];
    
    if (!activityData) return { success: false, message: 'Invalid activity!' };
    
    // Check daily limit
    if (!dailyLogs.has(userKey)) {
        dailyLogs.set(userKey, {});
    }
    
    const todayLog = dailyLogs.get(userKey);
    const activityCount = todayLog[activity] || 0;
    
    if (activityCount >= activityData.maxPerDay) {
        return { success: false, message: `You've already logged ${activityData.name} today!` };
    }
    
    // Add points
    if (!userPoints.has(userId)) {
        userPoints.set(userId, 0);
    }
    
    const currentPoints = userPoints.get(userId);
    userPoints.set(userId, currentPoints + activityData.points);
    
    // Update daily log
    todayLog[activity] = activityCount + 1;
    
    // Add streak tracking
    if (!userStreaks.has(userId)) {
        userStreaks.set(userId, { streakCount: 0, lastActive: null });
    }
    
    const streak = userStreaks.get(userId);
    const today = new Date();
    let bonusPoints = 0;
    let streakMessage = '';
    
    // Check if last active was yesterday
    if (streak.lastActive) {
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (streak.lastActive.toDateString() === yesterday.toDateString()) {
            streak.streakCount++;
            // Bonus points for streaks every 5 days
            if (streak.streakCount % 5 === 0) {
                bonusPoints = Math.floor(streak.streakCount / 5);
                userPoints.set(userId, userPoints.get(userId) + bonusPoints);
                streakMessage = `\n🔥 ${streak.streakCount} day streak! Bonus: +${bonusPoints} pts`;
            } else {
                streakMessage = `\n🔥 ${streak.streakCount} day streak!`;
            }
        } else if (streak.lastActive.toDateString() !== today.toDateString()) {
            // Reset streak if missed a day
            streak.streakCount = 1;
            streakMessage = '\n🔥 1 day streak started!';
        } else {
            // Same day, maintain current streak
            streakMessage = `\n🔥 ${streak.streakCount} day streak continues!`;
        }
    } else {
        streak.streakCount = 1;
        streakMessage = '\n🔥 1 day streak started!';
    }
    
    streak.lastActive = today;
    
    return { 
        success: true, 
        points: activityData.points,
        bonusPoints: bonusPoints,
        total: userPoints.get(userId),
        activity: activityData.name,
        streakMessage: streakMessage
    };
}

function isAdmin(userId) {
    return adminUsers.has(userId) || userId === process.env.OWNER_ID; // Add OWNER_ID to .env file
}

client.on('messageCreate', async message => {
    if (message.author.bot) return;

    const args = message.content.split(' ');
    const command = args[0].toLowerCase();

    if (command === '!ping') {
        message.channel.send('Pong!');
    }

    // Admin commands
    if (command === '!addactivity' && isAdmin(message.author.id)) {
        const activityKey = args[1]?.toLowerCase();
        const points = parseInt(args[2]);
        const maxPerDay = parseInt(args[3]) || 1;
        const emoji = args[4] || '⭐';
        const name = args.slice(5).join(' ');

        if (!activityKey || !points || !name) {
            message.channel.send('❌ Usage: `!addactivity <key> <points> [maxPerDay] [emoji] <name>`\nExample: `!addactivity running 4 1 🏃 Running 30min`');
            return;
        }

        activities[activityKey] = { points, maxPerDay, emoji, name };
        message.channel.send(`✅ Added activity: ${emoji} **${name}** (${points} pts, max ${maxPerDay}/day)`);
    }

    if (command === '!removeactivity' && isAdmin(message.author.id)) {
        const activityKey = args[1]?.toLowerCase();
        
        if (!activityKey || !activities[activityKey]) {
            message.channel.send('❌ Activity not found! Use `!log` to see available activities.');
            return;
        }

        const removedActivity = activities[activityKey];
        delete activities[activityKey];
        message.channel.send(`✅ Removed activity: **${removedActivity.name}**`);
    }

    if (command === '!modifyactivity' && isAdmin(message.author.id)) {
        const activityKey = args[1]?.toLowerCase();
        const field = args[2]?.toLowerCase();
        const value = args.slice(3).join(' ');

        if (!activityKey || !activities[activityKey] || !field || !value) {
            message.channel.send('❌ Usage: `!modifyactivity <key> <field> <value>`\nFields: points, maxperday, emoji, name');
            return;
        }

        switch (field) {
            case 'points':
                activities[activityKey].points = parseInt(value);
                break;
            case 'maxperday':
                activities[activityKey].maxPerDay = parseInt(value);
                break;
            case 'emoji':
                activities[activityKey].emoji = value;
                break;
            case 'name':
                activities[activityKey].name = value;
                break;
            default:
                message.channel.send('❌ Invalid field! Use: points, maxperday, emoji, name');
                return;
        }

        const activity = activities[activityKey];
        message.channel.send(`✅ Modified **${activityKey}**: ${activity.emoji} ${activity.name} (${activity.points} pts, max ${activity.maxPerDay}/day)`);
    }

    if (command === '!addadmin' && isAdmin(message.author.id)) {
        const userId = args[1] || message.mentions.users.first()?.id;
        
        if (!userId) {
            message.channel.send('❌ Usage: `!addadmin <@user>` or `!addadmin <userID>`');
            return;
        }

        adminUsers.add(userId);
        const user = await client.users.fetch(userId);
        message.channel.send(`✅ Added **${user.username}** as admin`);
    }

    if (command === '!removeadmin' && isAdmin(message.author.id)) {
        const userId = args[1] || message.mentions.users.first()?.id;
        
        if (!userId) {
            message.channel.send('❌ Usage: `!removeadmin <@user>` or `!removeadmin <userID>`');
            return;
        }

        adminUsers.delete(userId);
        const user = await client.users.fetch(userId);
        message.channel.send(`✅ Removed **${user.username}** from admin`);
    }

    // Log activity commands
    if (command === '!log') {
        const activity = args[1]?.toLowerCase();
        if (!activity) {
            const activityList = Object.entries(activities)
                .map(([key, data]) => `${data.emoji} \`!log ${key}\` - ${data.name} (${data.points} pts)`)
                .join('\n');
            message.channel.send(`**Available Activities:**\n${activityList}`);
            return;
        }

        const result = addPoints(message.author.id, activity);
        if (result.success) {
            let responseMessage = `✅ **${result.activity}** logged! +${result.points} points`;
            if (result.bonusPoints > 0) {
                responseMessage += ` (+${result.bonusPoints} streak bonus)`;
            }
            responseMessage += `${result.streakMessage}\n🏆 Total points: **${result.total}**`;
            message.channel.send(responseMessage);
        } else {
            message.channel.send(`❌ ${result.message}`);
        }
    }

    // Check personal points
    if (command === '!points' || command === '!score') {
        const points = userPoints.get(message.author.id) || 0;
        const streak = userStreaks.get(message.author.id) || { streakCount: 0 };
        
        const canvas = createCanvas(400, 170);
        const ctx = canvas.getContext('2d');
        
        // Background
        ctx.fillStyle = '#2C2F33';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Outer border
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 4;
        ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);
        
        // Inner border
        ctx.strokeStyle = '#7289DA';
        ctx.lineWidth = 2;
        ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);
        
        // Profile section background
        ctx.fillStyle = 'rgba(255, 215, 0, 0.1)';
        ctx.fillRect(15, 15, canvas.width - 30, canvas.height - 30);
        
        try {
            // Profile picture with decorative border
            const avatar = await loadImage(message.author.displayAvatarURL({ extension: 'png', size: 128 }));
            
            // Avatar outer border (gold)
            ctx.strokeStyle = '#FFD700';
            ctx.lineWidth = 3;
            ctx.strokeRect(17, 17, 66, 66);
            
            // Avatar inner border (white)
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 2;
            ctx.strokeRect(20, 20, 60, 60);
            
            ctx.drawImage(avatar, 22, 22, 56, 56);
        } catch (error) {
            ctx.fillStyle = '#7289DA';
            ctx.fillRect(22, 22, 56, 56);
            
            // Border for default avatar
            ctx.strokeStyle = '#FFD700';
            ctx.lineWidth = 3;
            ctx.strokeRect(17, 17, 66, 66);
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 2;
            ctx.strokeRect(20, 20, 60, 60);
        }
        
        // Text with shadow effect
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.font = 'bold 20px Arial';
        ctx.fillText(message.author.username, 102, 47);
        
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 20px Arial';
        ctx.fillText(message.author.username, 100, 45);
        
        // Points with glow effect
        ctx.fillStyle = 'rgba(255, 215, 0, 0.5)';
        ctx.font = 'bold 24px Arial';
        ctx.fillText(`${points} Points`, 102, 77);
        
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 24px Arial';
        ctx.fillText(`${points} Points`, 100, 75);
        
        // Streak display
        ctx.fillStyle = 'rgba(255, 100, 0, 0.5)';
        ctx.font = 'bold 16px Arial';
        ctx.fillText(`🔥 ${streak.streakCount} Day Streak`, 102, 97);
        
        ctx.fillStyle = '#FF6400';
        ctx.font = 'bold 16px Arial';
        ctx.fillText(`🔥 ${streak.streakCount} Day Streak`, 100, 95);
        
        // Progress bar (optional)
        const nextMilestone = Math.ceil(points / 50) * 50 || 50;
        const progress = points / nextMilestone;
        
        // Progress bar background
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.fillRect(100, 120, 280, 10);
        
        // Progress bar fill
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(100, 120, 280 * progress, 10);
        
        // Progress bar border
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1;
        ctx.strokeRect(100, 120, 280, 10);
        
        // Progress text
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '12px Arial';
        ctx.fillText(`Next milestone: ${nextMilestone} pts`, 100, 150);
        
        const attachment = new AttachmentBuilder(canvas.toBuffer(), { name: 'points.png' });
        message.channel.send({ files: [attachment] });
    }

    // Leaderboard
    if (command === '!leaderboard' || command === '!top') {
        const sortedUsers = Array.from(userPoints.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10);

        if (sortedUsers.length === 0) {
            message.channel.send('🏆 No points logged yet! Start with `!log` to see available activities.');
            return;
        }

        // Create canvas
        const canvas = createCanvas(600, 80 + (sortedUsers.length * 60));
        const ctx = canvas.getContext('2d');

        // Background
        ctx.fillStyle = '#2C2F33';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Outer border
        ctx.strokeStyle = '#FFD700'; // Gold border
        ctx.lineWidth = 4;
        ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);

        // Inner decorative border
        ctx.strokeStyle = '#7289DA'; // Discord blue
        ctx.lineWidth = 2;
        ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

        // Title with background
        ctx.fillStyle = 'rgba(255, 215, 0, 0.2)'; // Semi-transparent gold
        ctx.fillRect(20, 15, canvas.width - 40, 50);
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 2;
        ctx.strokeRect(20, 15, canvas.width - 40, 50);

        // Title text
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 24px Arial';
        ctx.fillText('🏆 LEADERBOARD 🏆', 30, 45);

        // Draw each user with individual borders
        for (let i = 0; i < sortedUsers.length; i++) {
            const [userId, points] = sortedUsers[i];
            const user = await client.users.fetch(userId);
            const y = 80 + (i * 60);
            
            // User entry background
            ctx.fillStyle = i % 2 === 0 ? 'rgba(114, 137, 218, 0.1)' : 'rgba(255, 255, 255, 0.05)';
            ctx.fillRect(20, y - 5, canvas.width - 40, 50);
            
            // User entry border (highlight top 3)
            if (i < 3) {
                ctx.strokeStyle = i === 0 ? '#FFD700' : i === 1 ? '#C0C0C0' : '#CD7F32';
                ctx.lineWidth = 2;
                ctx.strokeRect(20, y - 5, canvas.width - 40, 50);
            }
            
            try {
                // Profile picture with border
                const avatar = await loadImage(user.displayAvatarURL({ extension: 'png', size: 128 }));
                
                // Avatar border
                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = 2;
                ctx.strokeRect(28, y + 3, 34, 34);
                
                ctx.drawImage(avatar, 30, y + 5, 30, 30);
            } catch (error) {
                // Default avatar with border
                ctx.fillStyle = '#7289DA';
                ctx.fillRect(30, y + 5, 30, 30);
                ctx.strokeStyle = '#FFFFFF';
                ctx.lineWidth = 2;
                ctx.strokeRect(30, y + 5, 30, 30);
            }

            // Rank and username
            const rank = i + 1;
            const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `${rank}.`;
            
            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 18px Arial';
            ctx.fillText(`${medal} ${user.username}`, 80, y + 25);
            
            ctx.fillStyle = '#FFD700';
            ctx.font = '16px Arial';
            ctx.fillText(`${points} pts`, 80, y + 40);
        }

        const attachment = new AttachmentBuilder(canvas.toBuffer(), { name: 'leaderboard.png' });
        message.channel.send({ files: [attachment] });
    }

    // Help command
    if (command === '!help') {
        const isUserAdmin = isAdmin(message.author.id);
        let helpText = `
🤖 **WellnessXP Bot Commands**

**Log Activities:**
\`!log\` - Show all available activities
\`!log <activity>\` - Log an activity for points

**Check Progress:**
\`!points\` - Check your points and streak
\`!leaderboard\` - View top 10 users

**Example:** \`!log gym\` to log a gym workout (+5 pts)

🏆 **Point System:**
${Object.entries(activities).map(([key, data]) => 
    `${data.emoji} ${data.name}: ${data.points} pts`
).join('\n')}`;

        if (isUserAdmin) {
            helpText += `

🔧 **Admin Commands:**
\`!addactivity <key> <points> [maxPerDay] [emoji] <name>\` - Add new activity
\`!removeactivity <key>\` - Remove activity
\`!modifyactivity <key> <field> <value>\` - Modify activity (fields: points, maxperday, emoji, name)
\`!addadmin <@user>\` - Add admin user
\`!removeadmin <@user>\` - Remove admin user`;
        }

        message.channel.send(helpText);
    }
});

client.login(TOKEN).catch(console.error);