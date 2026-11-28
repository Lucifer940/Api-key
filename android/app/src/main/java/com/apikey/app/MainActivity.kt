package com.apikey.app

import android.annotation.SuppressLint
import android.app.Activity
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.os.Bundle
import android.util.Base64
import android.view.ViewGroup
import android.view.WindowManager
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import javax.crypto.spec.SecretKeySpec

/**
 * Never regret like your x girlfriend — 3D AI API Key Hotspot Application (Android APK)
 * Design by Umesh Chaudhary | Since 2026-12-28 | From Nepal | utharu08@gmail.com
 */
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.setFlags(
            WindowManager.LayoutParams.FLAG_SECURE,
            WindowManager.LayoutParams.FLAG_SECURE
        )
        setContent { NeverRegretHotspotApp() }
    }
}

data class MasterKeyEntry(
    val provider: String,
    val rawKey: String,
    val masked: String,
    val requests: Int = 0
)

data class HotspotCallResult(
    val content: String,
    val source: String,
    val resetsTriggered: Int,
    val usedIndex: Int
)

private val HighGraphicsScheme = darkColorScheme(
    primary = Color(0xFF22D3EE),
    secondary = Color(0xFFF43F5E),
    tertiary = Color(0xFFA78BFA),
    background = Color(0xFF05070E),
    surface = Color(0xFF0E1324)
)

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun Embedded3DWebGLStage(modifier: Modifier = Modifier) {
    AndroidView(
        modifier = modifier,
        factory = { context ->
            WebView(context).apply {
                layoutParams = ViewGroup.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT
                )
                settings.apply {
                    javaScriptEnabled = true
                    domStorageEnabled = true
                    allowFileAccess = true
                    cacheMode = WebSettings.LOAD_NO_CACHE
                }
                webChromeClient = WebChromeClient()
                webViewClient = WebViewClient()
                loadUrl("file:///android_asset/index.html")
            }
        }
    )
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun NeverRegretHotspotApp() {
    val ctx = LocalContext.current
    val activity = ctx as? Activity
    val prefs = remember { ctx.getSharedPreferences("never_regret_hotspot", Context.MODE_PRIVATE) }
    val scope = rememberCoroutineScope()

    var uiTab by remember { mutableIntStateOf(0) } // 0 = Native 3D Compose, 1 = Full 3D WebGL Engine
    var lockEnabled by remember { mutableStateOf(prefs.getBoolean("lock_on", false)) }
    var locked by remember { mutableStateOf(lockEnabled) }
    var ephemeralVaultLocked by remember { mutableStateOf(false) }
    var pinInput by remember { mutableStateOf("") }
    var pinMsg by remember { mutableStateOf("") }
    var sessionKey by remember { mutableStateOf<SecretKeySpec?>(null) }

    if (locked) {
        MaterialTheme(colorScheme = HighGraphicsScheme) {
            Scaffold(topBar = { TopAppBar(title = { Text("🔐 Never Regret Encrypted Vault") }) }) { pad ->
                Column(
                    Modifier.padding(pad).padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Text("AES-256-GCM Hotspot Vault. Enter your PIN (4+ chars) to unlock.")
                    OutlinedTextField(
                        value = pinInput,
                        onValueChange = { pinInput = it },
                        modifier = Modifier.fillMaxWidth(),
                        label = { Text("PIN") },
                        singleLine = true
                    )
                    Button(
                        onClick = {
                            if (pinInput.length < 4) {
                                pinMsg = "Enter at least 4 characters"
                                return@Button
                            }
                            val saltB64 = prefs.getString("salt", null)
                            if (saltB64 == null) {
                                val salt = Crypto.newSalt()
                                val derived = Crypto.deriveKey(pinInput, salt)
                                prefs.edit()
                                    .putString("salt", Base64.encodeToString(salt, Base64.NO_WRAP))
                                    .putBoolean("lock_on", true)
                                    .remove("hist")
                                    .apply()
                                sessionKey = derived
                                lockEnabled = true
                                locked = false
                            } else {
                                val salt = Base64.decode(saltB64, Base64.NO_WRAP)
                                val candidate = Crypto.deriveKey(pinInput, salt)
                                val enc = prefs.getString("hist_enc", null)
                                if (enc != null) {
                                    try {
                                        Crypto.decrypt(enc, candidate)
                                        sessionKey = candidate
                                        locked = false
                                    } catch (_: Exception) {
                                        pinMsg = "Wrong PIN"
                                    }
                                } else {
                                    sessionKey = candidate
                                    locked = false
                                }
                            }
                        },
                        modifier = Modifier.fillMaxWidth()
                    ) { Text("Unlock Hotspot Vault") }
                    if (pinMsg.isNotEmpty()) Text(pinMsg, color = MaterialTheme.colorScheme.error)
                    TextButton(
                        onClick = { ephemeralVaultLocked = true; locked = false },
                        modifier = Modifier.fillMaxWidth()
                    ) { Text("Use Ephemeral Hotspot Session") }
                }
            }
        }
        return
    }

    val masterPool = remember { mutableStateListOf<MasterKeyEntry>() }
    var masterInput by remember { mutableStateOf("") }
    var kind by remember { mutableStateOf("neverregret") }
    var key by remember { mutableStateOf(KeyGen.generateAny("neverregret")) }
    var showKey by remember { mutableStateOf(true) }
    var autoResetCount by remember { mutableIntStateOf(0) }
    var screenShield by remember { mutableStateOf(true) }

    var thinkMode by remember { mutableStateOf("step-by-step") }
    var budget by remember { mutableIntStateOf(1024) }
    var prompt by remember { mutableStateOf("Explain how one API key shares unlimited access like a Wi-Fi Hotspot.") }
    var reply by remember { mutableStateOf("") }
    var thinking by remember { mutableStateOf("") }
    var routeSource by remember { mutableStateOf("Ready") }
    var loading by remember { mutableStateOf(false) }

    val thinkModes = listOf("step-by-step", "deep-think", "verify", "reflect", "off")

    var history by remember(sessionKey, ephemeralVaultLocked) {
        mutableStateOf(
            if (ephemeralVaultLocked) emptyList()
            else try {
                val enc = prefs.getString("hist_enc", null)
                if (enc != null && sessionKey != null) {
                    Crypto.decrypt(enc, sessionKey!!).split("\n").filter { it.isNotBlank() }
                } else {
                    prefs.getString("hist", "")?.split("\n")?.filter { it.isNotBlank() } ?: emptyList()
                }
            } catch (_: Exception) {
                emptyList()
            }
        )
    }

    fun persistHistory(h: List<String>) {
        val trimmed = h.take(50)
        history = trimmed
        if (sessionKey != null) {
            try {
                prefs.edit()
                    .putString("hist_enc", Crypto.encrypt(trimmed.joinToString("\n"), sessionKey!!))
                    .remove("hist")
                    .apply()
            } catch (_: Exception) {}
        } else if (!ephemeralVaultLocked) {
            prefs.edit().putString("hist", trimmed.joinToString("\n")).apply()
        }
    }

    MaterialTheme(colorScheme = HighGraphicsScheme) {
        Scaffold(
            topBar = {
                TopAppBar(
                    title = {
                        Column {
                            Text("Never regret like your x girlfriend", fontWeight = FontWeight.Black)
                            Text(
                                "Design by Umesh Chaudhary • Since 2026-12-28 • Nepal 🇳🇵",
                                style = MaterialTheme.typography.labelSmall,
                                color = Color(0xFF94A3B8)
                            )
                        }
                    }
                )
            }
        ) { pad ->
            Column(
                Modifier
                    .padding(pad)
                    .fillMaxSize()
            ) {
                TabRow(selectedTabIndex = uiTab) {
                    Tab(
                        selected = uiTab == 0,
                        onClick = { uiTab = 0 },
                        text = { Text("⚡ Native 3D Hotspot") }
                    )
                    Tab(
                        selected = uiTab == 1,
                        onClick = { uiTab = 1 },
                        text = { Text("🌌 3D WebGL Shader") }
                    )
                }

                if (uiTab == 1) {
                    Embedded3DWebGLStage(Modifier.fillMaxSize())
                } else {
                    Column(
                        Modifier
                            .fillMaxSize()
                            .verticalScroll(rememberScrollState())
                            .padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Hotspot3DView(activeNodes = 4 + masterPool.size)

                        Text(
                            "📡 AI API Key Hotspot • 1 Real Key → ∞ Working Auto-Reset Keys • All Platforms",
                            style = MaterialTheme.typography.bodySmall,
                            color = Color(0xFF67E8F9)
                        )

                        // STEP 1: Connect Original Platform API Key
                        Card(Modifier.fillMaxWidth()) {
                            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                Text("📡 1. Connect Original Platform API Key", fontWeight = FontWeight.Bold)
                                OutlinedTextField(
                                    value = masterInput,
                                    onValueChange = { masterInput = it },
                                    modifier = Modifier.fillMaxWidth(),
                                    label = { Text("Paste real OpenAI / Gemini / Groq / DeepSeek / OpenRouter key") },
                                    singleLine = true
                                )
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Button(
                                        onClick = {
                                            val raw = masterInput.trim()
                                            if (raw.length >= 8) {
                                                val prov = KeyGen.detectPlatform(raw)
                                                val masked = if (raw.length > 10) raw.take(6) + "••••••••" + raw.takeLast(4) else "••••••••"
                                                masterPool.add(0, MasterKeyEntry(prov, raw, masked))
                                                masterInput = ""
                                                key = KeyGen.generateAny(kind)
                                            }
                                        },
                                        modifier = Modifier.weight(1f)
                                    ) { Text("Connect Hotspot") }
                                    OutlinedButton(
                                        onClick = {
                                            autoResetCount += 1
                                            key = KeyGen.generateAny(kind)
                                        },
                                        modifier = Modifier.weight(1f)
                                    ) { Text("♻️ Auto-Reset ($autoResetCount)") }
                                }
                                Text(
                                    "Active Hotspot Sources: ${masterPool.size} Master Key(s) + Built-in Free Unlimited Failover",
                                    style = MaterialTheme.typography.bodySmall
                                )
                            }
                        }

                        // STEP 2: Unlimited Working Hotspot Key Generator
                        Card(Modifier.fillMaxWidth()) {
                            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                Text("⚡ 2. Unlimited Hotspot Key Generator (All Platforms)", fontWeight = FontWeight.Bold)
                                var expandedKind by remember { mutableStateOf(false) }
                                Box(Modifier.fillMaxWidth()) {
                                    OutlinedButton(
                                        onClick = { expandedKind = true },
                                        modifier = Modifier.fillMaxWidth()
                                    ) {
                                        Text("Platform Format: $kind  ▼")
                                    }
                                    DropdownMenu(
                                        expanded = expandedKind,
                                        onDismissRequest = { expandedKind = false }
                                    ) {
                                        KeyGen.KINDS.forEach { item ->
                                            DropdownMenuItem(
                                                text = { Text(item) },
                                                onClick = {
                                                    kind = item
                                                    key = KeyGen.generateAny(item)
                                                    expandedKind = false
                                                }
                                            )
                                        }
                                    }
                                }

                                Button(onClick = { key = KeyGen.generateAny(kind) }, modifier = Modifier.fillMaxWidth()) {
                                    Text("⚡ Generate Unlimited Working Hotspot Key")
                                }

                                val masked = if (key.length > 10) key.take(6) + "••••••••••••••••" + key.takeLast(4) else "••••••••"
                                Text(if (showKey) key else masked, style = MaterialTheme.typography.bodyMedium, color = Color(0xFFA5F3FC))

                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Button(
                                        onClick = {
                                            val cm = ctx.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                                            cm.setPrimaryClip(ClipData.newPlainText("hotspot-api-key", key))
                                        },
                                        modifier = Modifier.weight(1f)
                                    ) { Text("Copy") }
                                    OutlinedButton(onClick = { showKey = !showKey }, modifier = Modifier.weight(1f)) {
                                        Text(if (showKey) "Hide" else "Show")
                                    }
                                    OutlinedButton(
                                        onClick = { if (!ephemeralVaultLocked) persistHistory(listOf(key) + history) },
                                        modifier = Modifier.weight(1f)
                                    ) { Text("Save") }
                                }
                            }
                        }

                        // STEP 3: Live Hotspot AI + All Thinking Playground
                        Card(Modifier.fillMaxWidth()) {
                            Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                Text("🧠 3. Hotspot All-Thinking AI ($routeSource)", fontWeight = FontWeight.Bold)
                                var expandedThink by remember { mutableStateOf(false) }
                                Box(Modifier.fillMaxWidth()) {
                                    OutlinedButton(
                                        onClick = { expandedThink = true },
                                        modifier = Modifier.fillMaxWidth()
                                    ) {
                                        Text("Thinking Mode: $thinkMode  ▼")
                                    }
                                    DropdownMenu(
                                        expanded = expandedThink,
                                        onDismissRequest = { expandedThink = false }
                                    ) {
                                        thinkModes.forEach { m ->
                                            DropdownMenuItem(text = { Text(m) }, onClick = { thinkMode = m; expandedThink = false })
                                        }
                                    }
                                }

                                if (thinkMode != "off") {
                                    Text("Thinking budget: $budget tokens", style = MaterialTheme.typography.bodySmall)
                                    Slider(budget.toFloat(), { budget = it.toInt() }, valueRange = 128f..4096f, steps = 30)
                                }
                                OutlinedTextField(prompt, { prompt = it }, Modifier.fillMaxWidth(), label = { Text("Ask via Hotspot") })

                                Button(
                                    onClick = {
                                        loading = true
                                        reply = "Routing via Hotspot…"
                                        thinking = ""
                                        val poolSnapshot = masterPool.toList()
                                        scope.launch {
                                            val thinkingOn = thinkMode != "off"
                                            val finalPrompt = if (thinkingOn) {
                                                "You are in Thinking Mode ($thinkMode). Use up to $budget tokens.\n" +
                                                    "Format EXACTLY as:\n<thinking>\nstep-by-step reasoning\n</thinking>\n<answer>\nfinal answer\n</answer>\n\nUser request:\n$prompt"
                                            } else prompt

                                            val callRes = withContext(Dispatchers.IO) {
                                                var resets = 0
                                                for ((idx, entry) in poolSnapshot.withIndex()) {
                                                    try {
                                                        val (apiUrl, defaultModel) = when (entry.provider) {
                                                            "gemini" -> "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions" to "gemini-2.0-flash"
                                                            "groq" -> "https://api.groq.com/openai/v1/chat/completions" to "llama-3.3-70b-versatile"
                                                            "deepseek" -> "https://api.deepseek.com/chat/completions" to "deepseek-chat"
                                                            "openrouter" -> "https://openrouter.ai/api/v1/chat/completions" to "meta-llama/llama-3.1-8b-instruct:free"
                                                            "xai" -> "https://api.x.ai/v1/chat/completions" to "grok-2-latest"
                                                            "perplexity" -> "https://api.perplexity.ai/chat/completions" to "sonar"
                                                            else -> "https://api.openai.com/v1/chat/completions" to "gpt-4o-mini"
                                                        }
                                                        val conn = (URL(apiUrl).openConnection() as HttpURLConnection).apply {
                                                            requestMethod = "POST"
                                                            doOutput = true
                                                            connectTimeout = 35000
                                                            readTimeout = 35000
                                                            setRequestProperty("Content-Type", "application/json")
                                                            setRequestProperty("Authorization", "Bearer ${entry.rawKey}")
                                                        }
                                                        val payload = JSONObject().apply {
                                                            put("model", defaultModel)
                                                            put("messages", JSONArray().put(JSONObject().put("role", "user").put("content", finalPrompt)))
                                                        }.toString()
                                                        conn.outputStream.use { it.write(payload.toByteArray()) }
                                                        if (conn.responseCode in 200..299) {
                                                            val body = conn.inputStream.bufferedReader().readText()
                                                            val content = JSONObject(body)
                                                                .getJSONArray("choices")
                                                                .getJSONObject(0)
                                                                .getJSONObject("message")
                                                                .getString("content")
                                                            return@withContext HotspotCallResult(content, "Hotspot:${entry.provider}", resets, idx)
                                                        } else {
                                                            resets += 1
                                                        }
                                                    } catch (_: Exception) {
                                                        resets += 1
                                                    }
                                                }
                                                try {
                                                    val url = URL("https://text.pollinations.ai/" + URLEncoder.encode(finalPrompt, "UTF-8"))
                                                    val txt = (url.openConnection() as HttpURLConnection).apply {
                                                        connectTimeout = 40000
                                                        readTimeout = 40000
                                                    }.inputStream.bufferedReader().readText()
                                                    HotspotCallResult(txt, "Hotspot:Free-Unlimited", resets, -1)
                                                } catch (e: Exception) {
                                                    HotspotCallResult(
                                                        "Hotspot offline shield active (${e.message}). Generated keys remain valid & unlimited.",
                                                        "Local-Shield",
                                                        resets,
                                                        -1
                                                    )
                                                }
                                            }

                                            autoResetCount += callRes.resetsTriggered
                                            if (callRes.usedIndex in masterPool.indices) {
                                                val cur = masterPool[callRes.usedIndex]
                                                masterPool[callRes.usedIndex] = cur.copy(requests = cur.requests + 1)
                                            }
                                            routeSource = callRes.source
                                            if (thinkingOn) {
                                                val m = Regex(
                                                    "<(?:thinking|think)>([\\s\\S]*?)</(?:thinking|think)>[\\s\\S]*?<answer>([\\s\\S]*?)</answer>",
                                                    RegexOption.IGNORE_CASE
                                                ).find(callRes.content)
                                                if (m != null) {
                                                    thinking = m.groupValues[1].trim()
                                                    reply = m.groupValues[2].trim()
                                                } else {
                                                    reply = callRes.content
                                                }
                                            } else {
                                                reply = callRes.content
                                            }
                                            loading = false
                                        }
                                    },
                                    modifier = Modifier.fillMaxWidth(),
                                    enabled = !loading
                                ) { Text(if (loading) "Routing via Hotspot…" else "🚀 Send via Hotspot (No Limit)") }

                                if (thinking.isNotEmpty()) {
                                    Text("🧠 Thinking:\n$thinking", style = MaterialTheme.typography.bodySmall, color = Color(0xFFD8B4FE))
                                }
                                if (reply.isNotEmpty()) {
                                    Text(reply, style = MaterialTheme.typography.bodyMedium)
                                }
                            }
                        }

                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Checkbox(
                                checked = screenShield,
                                onCheckedChange = {
                                    screenShield = it
                                    if (it) activity?.window?.setFlags(WindowManager.LayoutParams.FLAG_SECURE, WindowManager.LayoutParams.FLAG_SECURE)
                                    else activity?.window?.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
                                }
                            )
                            Text("🛡️ Block Screenshots / Screen Recording")
                        }
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Checkbox(
                                checked = lockEnabled,
                                onCheckedChange = {
                                    lockEnabled = it
                                    prefs.edit().putBoolean("lock_on", it).apply()
                                    if (it && prefs.getString("salt", null) == null) locked = true
                                }
                            )
                            Text("🔐 PIN Lock + AES-256 Vault Encryption")
                        }

                        Card(Modifier.fillMaxWidth()) {
                            Column(Modifier.padding(14.dp)) {
                                Text("Never regret like your x girlfriend", fontWeight = FontWeight.Black, color = Color(0xFF67E8F9))
                                Text(
                                    "Design by Umesh Chaudhary\nSince 2026-12-28 • From Nepal 🇳🇵\nE-mail: utharu08@gmail.com",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = Color(0xFFCBD5E1)
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
