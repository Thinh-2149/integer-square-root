`timescale 1ns/1ps
module test;
    logic clk;
    logic rst;
    logic [7:0] n;
    logic start;
    logic [3:0] root;
    logic [7:0] remainder;
    logic busy;
    logic done;
    integer_square_root dut(.*);
    integer csv, cycle=0, checks=0, i;
    task tick;
        begin
            #4; clk=1; #1; cycle=cycle+1;
            $fwrite(csv,"%0d,%0h,%0h,%0h,%0h,%0h,%0h\n",cycle,n,start,root,remainder,busy,done);
            #4; clk=0; #1;
        end
    endtask
    task check(input logic passed, input string message);
        begin
            checks=checks+1;
            if(passed !== 1'b1) $fatal(1,"Cycle %0d: %s",cycle,message);
        end
    endtask
integer q;
task solve_value(input integer value);
    begin
        n=value; start=1; tick; start=0;
        check(busy && !done,"accepted operand");
        repeat(3) begin tick; check(busy && !done,"four-cycle latency"); end
        tick; q=root;
        check(done && !busy && q*q<=value && (q+1)*(q+1)>value,"floor square root");
        check(remainder==value-q*q,"exact remainder");
    end
endtask
    initial begin
        $dumpfile("build/trace.vcd"); $dumpvars(0,test);
        csv=$fopen("build/samples.csv","w");
        if(!csv) $fatal(1,"Cannot open sample file");
        $fdisplay(csv,"cycle,n,start,root,remainder,busy,done");
        clk=0; rst=1; n=0; start=0;
        tick; rst=0;
        solve_value(0); solve_value(80); solve_value(81);
        for(i=0;i<256;i=i+1) solve_value(i);
        $display("PASS: %0d checks, %0d clock edges",checks,cycle);
        $fclose(csv); $finish;
    end
    initial begin #1000000; $fatal(1,"Testbench timeout"); end
endmodule
