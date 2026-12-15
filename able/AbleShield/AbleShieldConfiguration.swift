import ManagedSettings
import ManagedSettingsUI
import UIKit

/// The Able screen that covers an app once its limit is reached.
class AbleShieldConfiguration: ShieldConfigurationDataSource {
    override func configuration(shielding application: Application) -> ShieldConfiguration {
        make(name: application.localizedDisplayName)
    }

    override func configuration(shielding application: Application, in category: ActivityCategory) -> ShieldConfiguration {
        make(name: application.localizedDisplayName)
    }

    override func configuration(shielding webDomain: WebDomain) -> ShieldConfiguration {
        make(name: webDomain.domain)
    }

    override func configuration(shielding webDomain: WebDomain, in category: ActivityCategory) -> ShieldConfiguration {
        make(name: webDomain.domain)
    }

    private func make(name: String?) -> ShieldConfiguration {
        let settings = ScreenTimeShared.load()
        let accent = UIColor(red: 0.42, green: 0.48, blue: 1.0, alpha: 1)
        let primary: String
        if let m = settings.focusMinutes { primary = "Start \(m)-minute focus" } else { primary = "Close app" }
        let icon = UIImage(systemName: "circle.circle.fill")?
            .withTintColor(accent, renderingMode: .alwaysOriginal)
        return ShieldConfiguration(
            backgroundBlurStyle: .systemUltraThinMaterialDark,
            backgroundColor: UIColor(red: 0.03, green: 0.03, blue: 0.09, alpha: 0.6),
            icon: icon,
            title: .init(text: "You've been on \(name ?? "this app") for \(settings.thresholdMinutes) minutes.", color: .white),
            subtitle: .init(text: settings.contextLine, color: UIColor(white: 1, alpha: 0.75)),
            primaryButtonLabel: .init(text: primary, color: .white),
            primaryButtonBackgroundColor: accent,
            secondaryButtonLabel: .init(text: "5 more minutes", color: UIColor(white: 1, alpha: 0.85))
        )
    }
}
