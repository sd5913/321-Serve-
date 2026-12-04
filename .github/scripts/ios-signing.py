import datetime
import plistlib
import sys
import uuid


def validate_profile(path, team, bundle_id):
    with open(path, 'rb') as source:
        profile = plistlib.load(source)
    entitlements = profile["Entitlements"]
    assert profile["TeamIdentifier"] == [team], "Wrong provisioning team"
    prefix, _, application_id = entitlements["application-identifier"].partition(".")
    assert application_id == bundle_id and prefix in profile["ApplicationIdentifierPrefix"], "Wrong provisioning app ID"
    assert not entitlements.get("get-task-allow"), "Development profile"
    assert "ProvisionedDevices" not in profile and not profile.get("ProvisionsAllDevices"), "Expected App Store distribution profile"
    assert profile["ExpirationDate"] > datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None), "Expired profile"
    profile_uuid = profile["UUID"]
    assert str(uuid.UUID(profile_uuid)) == profile_uuid.lower(), "Invalid provisioning profile UUID"
    return profile_uuid


def write_export_options(path, team, bundle_id, profile, identity):
    with open(path, 'wb') as output:
        plistlib.dump({
            "method": "app-store-connect",
            "destination": "export",
            "signingStyle": "manual",
            "signingCertificate": identity,
            "teamID": team,
            "provisioningProfiles": {bundle_id: profile},
            "manageAppVersionAndBuildNumber": False,
        }, output)


if __name__ == "__main__":
    command, *args = sys.argv[1:]
    if command == "validate-profile":
        print(validate_profile(*args))
    elif command == "export-options":
        write_export_options(*args)
    else:
        sys.exit("Unknown signing metadata command")
