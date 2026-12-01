# Integer Square Root

Consume two bits of the radicand per iteration. Each step compares the shifted remainder against four times the partial root plus one. The final result satisfies q² ≤ n < (q+1)².

[Interactive demo](https://thinh-2149.github.io/integer-square-root/) · [GitHub Actions](https://github.com/Thinh-2149/integer-square-root/actions/workflows/verify.yml)

## Block diagram

```mermaid
flowchart LR
    n0["Radicand shift register"]
    n1["Trial subtractor"]
    n2["Root and remainder"]
    n0 --> n1 --> n2
```

## Signal interface

| Signal | Direction | Width | Meaning |
| --- | --- | ---: | --- |
| `clk` | Input | 1 | Rising-edge clock. |
| `rst` | Input | 1 | Synchronous active-high reset. |
| `n` | Input | 8 | Unsigned radicand. |
| `start` | Input | 1 | Latch a new operand while idle. |
| `root` | Output | 4 | Partial or completed integer root. |
| `remainder` | Output | 8 | Partial or completed remainder. |
| `busy` | Output | 1 | Four iterations in progress. |
| `done` | Output | 1 | One-cycle completion pulse. |

All sequential state changes on the rising edge of `clk`. Assert `rst` high across a rising edge to reset the controller. Inputs are assumed synchronous in this educational design.

## Try the lab

- **Zero input.** Root and remainder both zero.
- **Square boundary.** Compare inputs 80 and 81.
- **All byte values.** Check the root and remainder for 0–255.

The live controls use an independent JavaScript model. Open **Recorded RTL samples** for post-edge values written by the SystemVerilog testbench. Hardware ports are hexadecimal, and the cycle counter is decimal. The sample viewer lets you choose any contiguous window from the run.

## Reproduce

On Ubuntu, install Icarus Verilog, Yosys, Node.js and Bash. From the repository root run:

```sh
bash verify.sh
python3 -m http.server 8000 --directory dist
```

Open `http://localhost:8000`. The self-checking testbench stops on the first mismatch. The script also synthesizes the design and checks the netlist with Yosys. The **rtl-verification** Actions artifact includes `trace.vcd`, CSV and JSON samples, simulation and synthesis logs, and the synthesized JSON netlist. After deployment, a browser check opens the public page at 390 px, runs the three scenarios, checks the source link and opens the recorded samples.
