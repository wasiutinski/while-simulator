rec {
  description = "Simulator for WHILE and LOOP programs";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-25.11";
    dried-nix-flakes.url = "github:cyberus-technology/dried-nix-flakes";
    dream2nix = {
      url = "github:nix-community/dream2nix";
      inputs.nixpkgs.follows = "nixpkgs";
    };
  };

  outputs =
    inputs:
    inputs.dried-nix-flakes inputs (
      { nixpkgs, dream2nix, ... }:
      let
        pkgs = nixpkgs.legacyPackages;
        npmMeta = builtins.fromJSON (builtins.readFile ./package.json);
        inherit (npmMeta) version;

        meta = {
          inherit description;
          homepage = npmMeta.repository.url;
        };

        paths = {
          paths = {
            projectRoot = ./.;
            projectRootFile = "flake.nix";
            package = ./.;
          };
        };

      in
      rec {
        packages =
          let
            while-simulator = dream2nix.lib.evalModules {
              packageSets.nixpkgs = pkgs;

              modules = [
                paths
                (
                  {
                    lib,
                    config,
                    dream2nix,
                    ...
                  }:
                  {
                    name = "while-simulator";
                    inherit version;

                    imports = [
                      dream2nix.modules.dream2nix.nodejs-package-lock-v3
                      dream2nix.modules.dream2nix.nodejs-granular-v3
                    ];

                    mkDerivation = {
                      src = ./.;

                      installPhase = ''
                        runHook preInstall
                        cp -R build $out
                        runHook postInstall
                      '';
                    };

                    nodejs-package-lock-v3 = {
                      packageLockFile = "${config.mkDerivation.src}/package-lock.json";
                    };

                    nodejs-granular-v3 = {
                      buildScript = "NODE_OPTIONS=--max_old_space_size=4096 npm run build";
                    };
                  }
                )
              ];
            };
          in
          {
            inherit while-simulator;
            default = while-simulator;
          };

        apps =
          let
            while-simulator-preview = {
              type = "app";
              inherit meta;
              program = pkgs.lib.getExe (
                pkgs.writeShellApplication {
                  name = "while-simulator-preview";

                  runtimeInputs = [ pkgs.nodejs ];

                  text = ''
                    npm run start
                  '';
                }
              );
            };
          in
          {
            inherit while-simulator-preview;
            default = while-simulator-preview;
          };

        devShells.default = dream2nix.lib.evalModules {
          packageSets.nixpkgs = pkgs;

          modules = [
            paths
            (
              {
                lib,
                config,
                dream2nix,
                ...
              }:
              {
                name = "while-simulator";
                inherit version;

                imports = [
                  dream2nix.modules.dream2nix.nodejs-package-lock-v3
                  dream2nix.modules.dream2nix.nodejs-devshell-v3
                ];

                mkDerivation = {
                  src = ./.;

                  nativeBuildInputs = [
                    pkgs.nodejs
                  ];

                  buildPhase = "mkdir $out";
                };

                nodejs-package-lock-v3 = {
                  packageLockFile = "${config.mkDerivation.src}/package-lock.json";
                };
              }
            )
          ];
        };

        formatter = nixpkgs.legacyPackages.nixfmt;
      }
    );
}
