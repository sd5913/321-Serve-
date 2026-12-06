import UIKit
import Capacitor
#if DEBUG
import OSLog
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
