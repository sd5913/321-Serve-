import UIKit
import Capacitor
#if DEBUG
import OSLog
import WebKit
#endif

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = GameViewController()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}

final class GameViewController: UIViewController {
    private let game = CAPBridgeViewController()

    override func loadView() {
        view = UIView()
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        addChild(game)

        // Embed the Capacitor controller without replacing the view it manages.
        let gameView = game.view!
        view.backgroundColor = gameView.backgroundColor
        gameView.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(gameView)

        let safeArea = view.safeAreaLayoutGuide
        // On iPhone the web layout keeps controls inside the safe area.
        let edgeToEdge = traitCollection.userInterfaceIdiom == .phone
        NSLayoutConstraint.activate([
            gameView.topAnchor.constraint(equalTo: edgeToEdge ? view.topAnchor : safeArea.topAnchor),
            gameView.leadingAnchor.constraint(equalTo: edgeToEdge ? view.leadingAnchor : safeArea.leadingAnchor),
            gameView.trailingAnchor.constraint(equalTo: edgeToEdge ? view.trailingAnchor : safeArea.trailingAnchor),
            gameView.bottomAnchor.constraint(equalTo: edgeToEdge ? view.bottomAnchor : safeArea.bottomAnchor),
        ])
        game.didMove(toParent: self)
    }

    #if DEBUG
    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        guard ProcessInfo.processInfo.arguments.contains("--verify-grill-audio"), let webView = game.webView else { return }
        verifyGrillAudio(in: webView)
    }

    private func verifyGrillAudio(in webView: WKWebView, attemptsRemaining: Int = 15) {
        let logger = Logger(subsystem: "org.sd5913.321serve", category: "GrillAudio")
        webView.callAsyncJavaScript("""
            if (location.protocol === 'about:' || window.Capacitor?.getPlatform?.() !== 'ios') return 'waiting for app';
            let step = 'module import';
            try {
                const base = new URL('/level04/', location.href);
                const wav = new URL('assets/audio/practice-0.wav', base).href;
                const mp3 = new URL('assets/Kitchen%20Party-90bpm.mp3', base).href;
                const { RoastWebAudio } = await import(new URL('audio-web.js', base).href);
                const audio = new RoastWebAudio(mp3);
                step = 'decoder setup';
                // Byte decoding is independent of user-gesture playback permission.
                audio.audioContext = new OfflineAudioContext(2, 1, 48000);
                step = 'practice WAV';
                await audio._load('practice-0', wav);
                step = 'soundtrack MP3';
                await audio._load('bgm', mp3);
                const valid = audio.buffers.get('practice-0').duration > 0 && audio.getDebugInfo().bgmDuration > 0;
                return valid ? 'decoded' : 'zero audio duration';
            } catch (error) {
                return `${step}: ${error.name}: ${error.message}`;
            }
            """, arguments: [:], in: nil, in: .page) { [weak self] result in
            switch result {
            case .success(let value):
                let outcome = value as? String ?? "missing result"
                if outcome == "waiting for app", attemptsRemaining > 1 {
                    DispatchQueue.main.asyncAfter(deadline: .now() + 2) {
                        self?.verifyGrillAudio(in: webView, attemptsRemaining: attemptsRemaining - 1)
                    }
                } else if outcome == "decoded" {
                    logger.notice("Grill bundle decoded: true")
                } else {
                    logger.error("Grill bundle failed: \(outcome, privacy: .public)")
                }
            case .failure(let error):
                let details = (error as NSError).userInfo["WKJavaScriptExceptionMessage"] as? String ?? error.localizedDescription
                logger.error("Grill bundle failed: \(details, privacy: .public)")
            }
        }
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        guard let window = view.window, let scene = window.windowScene, let webView = game.webView else { return }
        let landscape = scene.interfaceOrientation.isLandscape && view.bounds.width > view.bounds.height
        let fillsWindow = webView.convert(webView.bounds, to: window) == window.bounds
        Logger(subsystem: "org.sd5913.321serve", category: "LaunchLayout")
            .notice("Landscape game viewport: \(landscape, privacy: .public), fills window: \(fillsWindow, privacy: .public)")
    }
    #endif

    override var childForStatusBarStyle: UIViewController? { game }
    override var childForStatusBarHidden: UIViewController? { game }
}
