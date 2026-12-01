module integer_square_root(
    input logic clk,
    input logic rst,
    input logic [7:0] n,
    input logic start,
    output logic [3:0] root,
    output logic [7:0] remainder,
    output logic busy,
    output logic done
);
logic [7:0] operand;
logic [1:0] iteration;
wire [9:0] expanded = {remainder,operand[7:6]};
wire [5:0] trial = {root,2'b01};
wire accept = expanded >= trial;
always_ff @(posedge clk) begin
    if (rst) begin operand<=0; iteration<=0; root<=0; remainder<=0; busy<=0; done<=0; end
    else begin
        done<=0;
        if (start && !busy) begin
            operand<=n; root<=0; remainder<=0; iteration<=0; busy<=1;
        end else if (busy) begin
            root<={root[2:0],accept};
            remainder<=accept ? expanded-trial : expanded;
            operand<=operand<<2;
            iteration<=iteration+1'b1;
            if(iteration==3) begin busy<=0; done<=1; end
        end
    end
end
endmodule
